module eve_frontier_contracts::gate {
    use eve_frontier_contracts::economy_config;
    use eve_frontier_contracts::ship::{Self, Ship};

    const E_SHIP_TOO_BIG: u64 = 301;
    const E_GATE_NO_ENERGY: u64 = 302;
    const E_COMPANY_NO_FUNDS: u64 = 303;
    const E_NOT_OWNER: u64 = 304;
    const E_NO_PROFIT: u64 = 305;
    const E_FRAUD_LIMIT: u64 = 306;
    const E_GATE_OVERCHARGED: u64 = 307;

    const MIN_COMPANY_RESERVE: u64 = 2000;   // Недоторканний фонд на закупівлю енергії
    const MAX_ENERGY_RESERVE: u64 = 2000;    // Захист від переливу каси через нескінченну здачу енергії
    const MAX_CELLS_PER_TX: u64 = 50;        // Ліміт продажу енергокомірок за 1 транзакцію

    // 1: Мала планетарна, 2: Середня орбітальна, 3: Велика зоряна брама
    public struct StarGate has key {
        id: UID,
        owner: address,
        gate_type: u8,
        energy_reserve: u64,
        company_credits: u64,
        total_collected_fees: u64
    }

    public fun create_gate(gate_type: u8, initial_energy: u64, ctx: &mut TxContext) {
        let safe_energy = if (initial_energy > MAX_ENERGY_RESERVE) { MAX_ENERGY_RESERVE } else { initial_energy };
        let g = StarGate {
            id: object::new(ctx),
            owner: ctx.sender(),
            gate_type,
            energy_reserve: safe_energy,
            company_credits: 10000,
            total_collected_fees: 0
        };
        transfer::share_object(g);
    }

    public fun jump(gate: &mut StarGate, player_ship: &mut Ship) {
        let s_class = ship::get_ship_class(player_ship);
        if (gate.gate_type == 1) {
            assert!(s_class == 1, E_SHIP_TOO_BIG);
        } else if (gate.gate_type == 2) {
            assert!(s_class <= 2, E_SHIP_TOO_BIG);
        };

        let energy_needed = (gate.gate_type as u64) * 10;
        assert!(gate.energy_reserve >= energy_needed, E_GATE_NO_ENERGY);

        let fee = economy_config::get_gate_fee(gate.gate_type);
        ship::spend_credits(player_ship, fee);

        gate.energy_reserve = gate.energy_reserve - energy_needed;
        gate.company_credits = gate.company_credits + fee;
        gate.total_collected_fees = gate.total_collected_fees + fee;
    }

    // Продаж енергокомірок брамі (із захистом від вимивання каси мультіакаунтами)
    public fun sell_energy_to_gate(gate: &mut StarGate, player_ship: &mut Ship, cells_amount: u64) {
        assert!(cells_amount > 0 && cells_amount <= MAX_CELLS_PER_TX, E_FRAUD_LIMIT);
        let added_energy = cells_amount * 5;
        assert!(gate.energy_reserve + added_energy <= MAX_ENERGY_RESERVE, E_GATE_OVERCHARGED);

        let mut price = economy_config::get_base_price(5);
        if (gate.energy_reserve < 100) {
            price = price * 2;
        };

        let payout = price * cells_amount;
        assert!(gate.company_credits >= payout, E_COMPANY_NO_FUNDS);

        gate.company_credits = gate.company_credits - payout;
        gate.energy_reserve = gate.energy_reserve + added_energy;
        ship::add_credits(player_ship, payout);
    }

    // Монополіст забирає чистий прибуток (лише власник брами, зберігаючи недоторканний резерв 2000 кр)
    public fun withdraw_company_credits(gate: &mut StarGate, owner_ship: &mut Ship, ctx: &TxContext) {
        assert!(ctx.sender() == gate.owner, E_NOT_OWNER);
        assert!(gate.company_credits > MIN_COMPANY_RESERVE, E_NO_PROFIT);

        let profit = gate.company_credits - MIN_COMPANY_RESERVE;
        gate.company_credits = MIN_COMPANY_RESERVE;
        ship::add_credits(owner_ship, profit);
    }
}