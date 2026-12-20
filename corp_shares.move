module corp_shares::corp_shares {
    use std::debug;
    use std::string;
    use sui::table::{Self, Table};

    // 1. ПОВНА АНКЕТА КОСМІЧНОЇ КОРПОРАЦІЇ
    public struct Corporation has store {
        founder: address,                     // Засновник (ти)
        total_shares: u64,                    // Усього випущено акцій (1 000)
        available_shares: u64,                // Вільні акції у продажі
        share_price: u64,                     // Ціна 1 акції (100 монет)
        treasury: u64,                        // Каса на будівництво станцій
        dividend_round: u64,                  // НОВЕ: Номер поточного раунду виплат (1, 2, 3...)
        dividend_pool: u64,                   // Прибуток для розподілу в поточному раунді
        remaining_dividends: u64,             // Залишок невиплачених дивідендів
        votes_yes: u64,                       // НОВЕ: Голоси акціонерів "ЗА" нове будівництво
        votes_no: u64,                        // НОВЕ: Голоси акціонерів "ПРОТИ"
        shareholders: Table<address, u64>,    // Бухгалтерська книга акцій [Гравець -> Акції]
        last_claimed_round: Table<address, u64>, // НОВЕ: В якому раунді гравець востаннє брав виплату
        has_voted: Table<address, bool>,      // НОВЕ: Чи проголосував акціонер
        corrupt_list: Table<address, bool>,   // Чорний список корупціонерів та зрадників
    }

    // 2. ЗАСНУВАННЯ КОРПОРАЦІЇ
    public fun create_corporation(
        founder: address,
        total_shares: u64,
        share_price: u64,
        ctx: &mut TxContext
    ): Corporation {
        Corporation {
            founder,
            total_shares,
            available_shares: total_shares,
            share_price,
            treasury: 0,
            dividend_round: 0,
            dividend_pool: 0,
            remaining_dividends: 0,
            votes_yes: 0,
            votes_no: 0,
            shareholders: table::new(ctx),
            last_claimed_round: table::new(ctx),
            has_voted: table::new(ctx),
            corrupt_list: table::new(ctx),
        }
    }

    // 3. КУПІВЛЯ АКЦІЙ ІНВЕСТОРОМ
    public fun buy_shares(
        corp: &mut Corporation,
        investor: address,
        shares_to_buy: u64,
        paid_coins: u64
    ) {
        assert!(!table::contains(&corp.corrupt_list, investor), 90);
        assert!(shares_to_buy > 0, 1);
        assert!(corp.available_shares >= shares_to_buy, 2);

        let total_cost = shares_to_buy * corp.share_price;
        assert!(paid_coins >= total_cost, 3);

        corp.available_shares = corp.available_shares - shares_to_buy;
        corp.treasury = corp.treasury + paid_coins;

        if (table::contains(&corp.shareholders, investor)) {
            let current_shares = table::borrow_mut(&mut corp.shareholders, investor);
            *current_shares = *current_shares + shares_to_buy;
        } else {
            table::add(&mut corp.shareholders, investor, shares_to_buy);
        };
    }

    // 4. НОВЕ: ПЕРЕКАЗ АКЦІЙ ІНШОМУ ЧЕСНОМУ ГРАВЦЮ (Вторинний ринок)
    public fun transfer_shares(
        corp: &mut Corporation,
        sender: address,
        recipient: address,
        amount: u64
    ) {
        // Забороняємо операції з корупціонерами (ні продати, ні купити зрадник не може!)
        assert!(!table::contains(&corp.corrupt_list, sender), 70);
        assert!(!table::contains(&corp.corrupt_list, recipient), 71);
        assert!(amount > 0, 72);
        assert!(table::contains(&corp.shareholders, sender), 73);

        let sender_shares = table::borrow_mut(&mut corp.shareholders, sender);
        assert!(*sender_shares >= amount, 74);
        *sender_shares = *sender_shares - amount;

        if (table::contains(&corp.shareholders, recipient)) {
            let rec_shares = table::borrow_mut(&mut corp.shareholders, recipient);
            *rec_shares = *rec_shares + amount;
        } else {
            table::add(&mut corp.shareholders, recipient, amount);
        };
    }

    // 5. НОВЕ: ГОЛОСУВАННЯ АКЦІОНЕРІВ (1 акція = 1 голос)
    public fun vote_on_proposal(
        corp: &mut Corporation,
        voter: address,
        support: bool // true = "ЗА", false = "ПРОТИ"
    ) {
        assert!(!table::contains(&corp.corrupt_list, voter), 80);
        assert!(table::contains(&corp.shareholders, voter), 81);
        assert!(!table::contains(&corp.has_voted, voter), 82); // Захист від повторного голосування

        let weight = *table::borrow(&corp.shareholders, voter);
        assert!(weight > 0, 83);

        table::add(&mut corp.has_voted, voter, true);
        if (support) {
            corp.votes_yes = corp.votes_yes + weight;
        } else {
            corp.votes_no = corp.votes_no + weight;
        };
    }

    // 6. АНТИКОРУПЦІЙНА ПАСТКА ТА КОНФІСКАЦІЯ АКЦІЙ ЗРАДНИКА
    public fun expose_and_confiscate_corrupt(
        corp: &mut Corporation,
        caller: address,
        traitor: address
    ) {
        assert!(caller == corp.founder, 91);
        assert!(traitor != corp.founder, 92);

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

    // 7. НОВИЙ РАУНД ВИПЛАТИ ДИВІДЕНДІВ (Можна запускати щомісяця!)
    public fun start_new_dividend_round(
        corp: &mut Corporation,
        caller: address,
        profit_amount: u64
    ) {
        assert!(caller == corp.founder, 4);
        assert!(profit_amount > 0, 5);

        corp.dividend_round = corp.dividend_round + 1; // Перемикаємо на новий раунд (1 -> 2 -> 3...)
        corp.dividend_pool = profit_amount;
        corp.remaining_dividends = profit_amount;
    }

    // 8. ОТРИМАННЯ ДИВІДЕНДІВ ЗА ПОТОЧНИЙ РАУНД
    public fun claim_dividends(
        corp: &mut Corporation,
        investor: address
    ): u64 {
        assert!(!table::contains(&corp.corrupt_list, investor), 95);
        assert!(table::contains(&corp.shareholders, investor), 6);
        assert!(corp.dividend_round > 0, 7);

        // Перевіряємо, чи не забирав інвестор виплату саме у ПОТОЧНОМУ раунді
        if (table::contains(&corp.last_claimed_round, investor)) {
            let last_round = *table::borrow(&corp.last_claimed_round, investor);
            assert!(last_round < corp.dividend_round, 8);
        };

        let investor_shares = *table::borrow(&corp.shareholders, investor);
        assert!(investor_shares > 0, 96);

        let payout = (corp.dividend_pool * investor_shares) / corp.total_shares;
        assert!(payout > 0, 9);
        assert!(corp.remaining_dividends >= payout, 10);

        // Оновлюємо номер раунду, в якому інвестор забрав гроші
        if (table::contains(&mut corp.last_claimed_round, investor)) {
            let r = table::borrow_mut(&mut corp.last_claimed_round, investor);
            *r = corp.dividend_round;
        } else {
            table::add(&mut corp.last_claimed_round, investor, corp.dividend_round);
        };

        corp.remaining_dividends = corp.remaining_dividends - payout;
        payout
    }

    // 9. ФІНАЛЬНИЙ ТЕСТ УСІЄЇ КОРПОРАЦІЇ (2 РАУНДИ ДИВІДЕНДІВ + ПЕРЕКАЗ + ГОЛОСУВАННЯ + КОНФІСКАЦІЯ)
    #[test]
    fun test_complete_corporation() {
        let founder = @0x1;
        let investor_1 = @0x2;
        let investor_2 = @0x3;
        let traitor = @0x4;
        let mut ctx = tx_context::dummy();

        let mut corp = create_corporation(founder, 1000, 100, &mut ctx);

        // 1. Інвестор 1 купує 400 акцій, Зрадник купує 200 акцій
        buy_shares(&mut corp, investor_1, 400, 40000);
        buy_shares(&mut corp, traitor, 200, 20000);

        // 2. Інвестор 1 передає 100 своїх акцій Інвестору 2 (тепер у 1-го = 300, у 2-го = 100)
        transfer_shares(&mut corp, investor_1, investor_2, 100);
        assert!(*table::borrow(&corp.shareholders, investor_1) == 300, 101);
        assert!(*table::borrow(&corp.shareholders, investor_2) == 100, 102);

        // 3. Зрадника викрито -> конфіскація його 200 акцій!
        expose_and_confiscate_corrupt(&mut corp, founder, traitor);

        // 4. Голосування за будівництво нової брами: Інвестор 1 (300 голосів) "ЗА", Інвестор 2 (100) "ПРОТИ"
        vote_on_proposal(&mut corp, investor_1, true);
        vote_on_proposal(&mut corp, investor_2, false);
        assert!(corp.votes_yes == 300, 103);
        assert!(corp.votes_no == 100, 104);

        // 5. РАУНД 1 дивідендів (10 000 монет): Інвестор 1 забирає 3 000 монет
        start_new_dividend_round(&mut corp, founder, 10000);
        assert!(claim_dividends(&mut corp, investor_1) == 3000, 105);

        // 6. РАУНД 2 дивідендів у наступному місяці (20 000 монет): Інвестор 1 знову забирає 6 000 монет!
        start_new_dividend_round(&mut corp, founder, 20000);
        assert!(claim_dividends(&mut corp, investor_1) == 6000, 106);

        // Прибираємо тестові таблиці
        let Corporation {
            founder: _, total_shares: _, available_shares: _, share_price: _,
            treasury: _, dividend_round: _, dividend_pool: _, remaining_dividends: _,
            votes_yes: _, votes_no: _, shareholders, last_claimed_round, has_voted, corrupt_list
        } = corp;
        table::drop(shareholders);
        table::drop(last_claimed_round);
        table::drop(has_voted);
        table::drop(corrupt_list);

        debug::print(&string::utf8(b"KORPORATSIYA ZAVERSHENA! 2 raundy dyvidendiv, golosuvannya i antykoruptsiya pratsyuyut!"));
    }
}