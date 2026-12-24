module eve_frontier_contracts::corp_shares {
    use sui::balance::{Self, Balance};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::table::{Self, Table};

    // Коди помилок
    const EZeroAmount: u64 = 1;
    const ENotEnoughShares: u64 = 2;
    const EInsufficientPayment: u64 = 3;
    const ENotFounder: u64 = 4;
    const ENotShareholder: u64 = 6;
    const ENoDividendRound: u64 = 7;
    const EAlreadyClaimed: u64 = 8;
    const EZeroPayout: u64 = 9;
    const ENotEnoughDividends: u64 = 10;
    const EAlreadyVoted: u64 = 82;
    const EZeroWeight: u64 = 83;
    const ECorruptUser: u64 = 90;
    const ECannotConfiscateFounder: u64 = 92;

    // 1. ГОЛОВНИЙ ОБ'ЄКТ КОРПОРАЦІЇ (Shared Object у блокчейні Sui)
    public struct Corporation has key {
        id: UID,
        founder: address,
        total_shares: u64,
        available_shares: u64,
        share_price: u64,                         // Ціна 1 акції в MIST
        treasury: Balance<SUI>,                   // Реальна скарбниця корпорації в SUI
        dividend_round: u64,                      // Поточний номер раунду дивідендів
        dividend_pool: u64,                       // Розмір пулу поточного раунду
        remaining_dividends: Balance<SUI>,        // Реальні SUI для виплати дивідендів
        proposal_id: u64,                         // Номер поточного голосування
        votes_yes: u64,
        votes_no: u64,
        shareholders: Table<address, u64>,
        last_claimed_round: Table<address, u64>,
        last_voted_proposal: Table<address, u64>, // Захист від подвійного голосування
        corrupt_list: Table<address, bool>,
    }

    // 2. СТВОРЕННЯ КОРПОРАЦІЇ ТА ПУБЛІКАЦІЯ В МЕРЕЖУ
    public fun create_corporation(
        total_shares: u64,
        share_price: u64,
        ctx: &mut TxContext
    ) {
        let corp = Corporation {
            id: object::new(ctx),
            founder: ctx.sender(),
            total_shares,
            available_shares: total_shares,
            share_price,
            treasury: balance::zero<SUI>(),
            dividend_round: 0,
            dividend_pool: 0,
            remaining_dividends: balance::zero<SUI>(),
            proposal_id: 1,
            votes_yes: 0,
            votes_no: 0,
            shareholders: table::new(ctx),
            last_claimed_round: table::new(ctx),
            last_voted_proposal: table::new(ctx),
            corrupt_list: table::new(ctx),
        };
        transfer::share_object(corp);
    }

    // 3. ПЕРВИННА КУПІВЛЯ АКЦІЙ ЗА SUI (зі здачею!)
    public fun buy_shares(
        corp: &mut Corporation,
        shares_to_buy: u64,
        mut payment: Coin<SUI>,
        ctx: &mut TxContext
    ) {
        let investor = ctx.sender();
        assert!(!table::contains(&corp.corrupt_list, investor), ECorruptUser);
        assert!(shares_to_buy > 0, EZeroAmount);
        assert!(corp.available_shares >= shares_to_buy, ENotEnoughShares);

        let total_cost = shares_to_buy * corp.share_price;
        assert!(coin::value(&payment) >= total_cost, EInsufficientPayment);

        let paid = coin::split(&mut payment, total_cost, ctx);
        balance::join(&mut corp.treasury, coin::into_balance(paid));
        transfer::public_transfer(payment, investor); // Повертаємо решту в гаманець

        corp.available_shares = corp.available_shares - shares_to_buy;

        if (table::contains(&corp.shareholders, investor)) {
            let current_shares = table::borrow_mut(&mut corp.shareholders, investor);
            *current_shares = *current_shares + shares_to_buy;
        } else {
            table::add(&mut corp.shareholders, investor, shares_to_buy);
        };
    }

    // 4. ПЕРЕКАЗ АКЦІЙ ІНШОМУ ГРАВЦЮ
    public fun transfer_shares(
        corp: &mut Corporation,
        recipient: address,
        amount: u64,
        ctx: &TxContext
    ) {
        let sender = ctx.sender();
        assert!(!table::contains(&corp.corrupt_list, sender), ECorruptUser);
        assert!(!table::contains(&corp.corrupt_list, recipient), ECorruptUser);
        assert!(amount > 0, EZeroAmount);
        assert!(table::contains(&corp.shareholders, sender), ENotShareholder);

        let sender_shares = table::borrow_mut(&mut corp.shareholders, sender);
        assert!(*sender_shares >= amount, ENotEnoughShares);
        *sender_shares = *sender_shares - amount;

        if (table::contains(&corp.shareholders, recipient)) {
            let rec_shares = table::borrow_mut(&mut corp.shareholders, recipient);
            *rec_shares = *rec_shares + amount;
        } else {
            table::add(&mut corp.shareholders, recipient, amount);
        };
    }

    // 5. ГОЛОСУВАННЯ АКЦІОНЕРІВ (1 акція = 1 голос, захист від повторного голосування)
    public fun vote_on_proposal(
        corp: &mut Corporation,
        support: bool,
        ctx: &TxContext
    ) {
        let voter = ctx.sender();
        assert!(!table::contains(&corp.corrupt_list, voter), ECorruptUser);
        assert!(table::contains(&corp.shareholders, voter), ENotShareholder);

        if (table::contains(&corp.last_voted_proposal, voter)) {
            let last_prop = *table::borrow(&corp.last_voted_proposal, voter);
            assert!(last_prop < corp.proposal_id, EAlreadyVoted);
            let prop_ref = table::borrow_mut(&mut corp.last_voted_proposal, voter);
            *prop_ref = corp.proposal_id;
        } else {
            table::add(&mut corp.last_voted_proposal, voter, corp.proposal_id);
        };

        let weight = *table::borrow(&corp.shareholders, voter);
        assert!(weight > 0, EZeroWeight);

        if (support) {
            corp.votes_yes = corp.votes_yes + weight;
        } else {
            corp.votes_no = corp.votes_no + weight;
        };
    }

    // Скидання голосування для нового питання (тільки засновник)
    public fun start_new_proposal(corp: &mut Corporation, ctx: &TxContext) {
        assert!(ctx.sender() == corp.founder, ENotFounder);
        corp.proposal_id = corp.proposal_id + 1;
        corp.votes_yes = 0;
        corp.votes_no = 0;
    }

    // 6. АНТИКОРУПЦІЙНА КОНФІСКАЦІЯ АКЦІЙ
    public fun expose_and_confiscate_corrupt(
        corp: &mut Corporation,
        traitor: address,
        ctx: &TxContext
    ) {
        assert!(ctx.sender() == corp.founder, ENotFounder);
        assert!(traitor != corp.founder, ECannotConfiscateFounder);

        if (!table::contains(&corp.corrupt_list, traitor)) {
            table::add(&mut corp.corrupt_list, traitor, true);
        };

        if (table::contains(&corp.shareholders, traitor)) {
            let traitor_shares = table::borrow_mut(&mut corp.shareholders, traitor);
            let confiscated = *traitor_shares;
            *traitor_shares = 0;
            corp.available_shares = corp.available_shares + confiscated;
        };
    }

    // 7. ЗАПУСК РАУНДУ ДИВІДЕНДІВ (Із реальним поповненням SUI та збереженням старих залишків!)
    public fun start_new_dividend_round(
        corp: &mut Corporation,
        profit_coin: Coin<SUI>,
        ctx: &TxContext
    ) {
        assert!(ctx.sender() == corp.founder, ENotFounder);
        let profit_amount = coin::value(&profit_coin);
        assert!(profit_amount > 0, EZeroAmount);

        corp.dividend_round = corp.dividend_round + 1;
        // Додаємо новий прибуток до незабраних залишків попередніх раундів
        balance::join(&mut corp.remaining_dividends, coin::into_balance(profit_coin));
        corp.dividend_pool = balance::value(&corp.remaining_dividends);
    }

    // 8. ОТРИМАННЯ ДИВІДЕНДІВ У ГАМАНЕЦЬ SUI
    public fun claim_dividends(
        corp: &mut Corporation,
        ctx: &mut TxContext
    ) {
        let investor = ctx.sender();
        assert!(!table::contains(&corp.corrupt_list, investor), ECorruptUser);
        assert!(table::contains(&corp.shareholders, investor), ENotShareholder);
        assert!(corp.dividend_round > 0, ENoDividendRound);

        if (table::contains(&corp.last_claimed_round, investor)) {
            let last_round = *table::borrow(&corp.last_claimed_round, investor);
            assert!(last_round < corp.dividend_round, EAlreadyClaimed);
        };

        let investor_shares = *table::borrow(&corp.shareholders, investor);
        assert!(investor_shares > 0, ENotShareholder);

        let payout_amount = (corp.dividend_pool * investor_shares) / corp.total_shares;
        assert!(payout_amount > 0, EZeroPayout);
        assert!(balance::value(&corp.remaining_dividends) >= payout_amount, ENotEnoughDividends);

        if (table::contains(&mut corp.last_claimed_round, investor)) {
            let r = table::borrow_mut(&mut corp.last_claimed_round, investor);
            *r = corp.dividend_round;
        } else {
            table::add(&mut corp.last_claimed_round, investor, corp.dividend_round);
        };

        let payout_coin = coin::from_balance(balance::split(&mut corp.remaining_dividends, payout_amount), ctx);
        transfer::public_transfer(payout_coin, investor);
    }

    // Вивід каси засновником (кошти від продажу акцій)
    public fun withdraw_treasury(
        corp: &mut Corporation,
        ctx: &mut TxContext
    ) {
        assert!(ctx.sender() == corp.founder, ENotFounder);
        let amount = balance::value(&corp.treasury);
        assert!(amount > 0, EZeroAmount);
        let payout = coin::from_balance(balance::split(&mut corp.treasury, amount), ctx);
        transfer::public_transfer(payout, corp.founder);
    }
}