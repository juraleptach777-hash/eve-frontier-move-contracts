module fortress_project::frontier_fortress {
    use std::debug;
    use std::string;

    const DEAD_END_SYSTEM_ID: u64 = 9999;

    // 1. ГОЛОВНА АНКЕТА БАЗИ (Зберігає стан усіх систем, складу та АЗС)
    public struct FortressSystem has drop {
        owner: address,                     // Власник бази (ти)
        gate_is_on: bool,                   // Чи увімкнена сама брама
        turret_is_on: bool,                 // Чи увімкнені захисні турелі
        fuel_reserve: u64,                  // Запас палива на базі
        jump_price: u64,                    // Ціна проходу для мирних торговців
        earned_coins: u64,                  // Каса зароблених монет
        vault_armor: u64,                   // Товщина броні сейфа
        bounty_reward: u64,                 // Винагорода мисливцю за пірата
        ore_storage: u64,                   // Скільки тонн руди на складі
        max_ore_capacity: u64,              // Максимальна місткість складу
        ore_buy_price: u64,                 // Ціна скупки 1 т руди (10 монет = собівартість палива)
        blacklist: vector<address>,         // Банда піратів у розшуку
        isolated_prisoners: vector<address> // Карцер: пірати, замкнені в тупику
    }

    // 2. СТВОРЕННЯ БАЗИ З НУЛЯ
    public fun build_fortress(owner: address): FortressSystem {
        FortressSystem {
            owner,
            gate_is_on: true,
            turret_is_on: true,
            fuel_reserve: 500,        // Стартовий запас палива
            jump_price: 50,
            earned_coins: 1000,
            vault_armor: 10000,
            bounty_reward: 300,
            ore_storage: 0,
            max_ore_capacity: 5000,
            ore_buy_price: 10,        // Скуповуємо по 10, продаємо руду та паливо по 15 (+50%!)
            blacklist: vector::empty(),
            isolated_prisoners: vector::empty(),
        }
    }

    // 3А. СКУПКА РУДИ У ШАХТАРІВ (По 10 монет за тонну)
    public fun sell_ore_to_fortress(
        sys: &mut FortressSystem,
        miner: address,
        ore_amount: u64
    ) {
        assert!(!vector::contains(&sys.blacklist, &miner), 20);
        assert!(!vector::contains(&sys.isolated_prisoners, &miner), 21);
        assert!(ore_amount > 0, 22);
        assert!(sys.ore_storage + ore_amount <= sys.max_ore_capacity, 23);

        let total_payment = ore_amount * sys.ore_buy_price;
        assert!(sys.earned_coins >= total_payment, 24);

        sys.ore_storage = sys.ore_storage + ore_amount;
        sys.earned_coins = sys.earned_coins - total_payment;
        let _ = miner;
    }

    // 3Б. ПРОДАЖ РУДИ ЛЕДАЧИМ КРАФТЕРАМ НА 50% ДОРОЖЧЕ (По 15 монет за тонну)
    public fun buy_ore_from_fortress(
        sys: &mut FortressSystem,
        buyer: address,
        ore_amount: u64,
        paid_coins: u64
    ) {
        assert!(!vector::contains(&sys.blacklist, &buyer), 25);
        assert!(!vector::contains(&sys.isolated_prisoners, &buyer), 26);
        assert!(ore_amount > 0, 27);
        assert!(sys.ore_storage >= ore_amount, 28);

        let sell_price_per_ton = (sys.ore_buy_price * 150) / 100; // 15 монет
        let total_cost = ore_amount * sell_price_per_ton;
        assert!(paid_coins >= total_cost, 29);

        sys.ore_storage = sys.ore_storage - ore_amount;
        sys.earned_coins = sys.earned_coins + paid_coins;
        let _ = buyer;
    }

    // 3В. НОВЕ: ЗАВОД ІЗ ПЕРЕРОБКИ РУДИ В ПАЛИВО (1 т руди -> 1 од. палива)
    public fun refine_ore_to_fuel(
        sys: &mut FortressSystem,
        ore_to_refine: u64
    ) {
        assert!(ore_to_refine > 0, 30);
        assert!(sys.ore_storage >= ore_to_refine, 31);

        // Переробляємо руду зі складу в готове паливо для брами та АЗС
        sys.ore_storage = sys.ore_storage - ore_to_refine;
        sys.fuel_reserve = sys.fuel_reserve + ore_to_refine;
    }

    // 3Г. НОВЕ: КОСМІЧНА АЗС — ПРОДАЖ ПАЛИВА ПІЛОТАМ НА 50% ДОРОЖЧЕ (По 15 монет!)
    public fun buy_fuel_from_fortress(
        sys: &mut FortressSystem,
        pilot: address,
        fuel_amount: u64,
        paid_coins: u64
    ) {
        // Піратам і в'язням паливо не продаємо
        assert!(!vector::contains(&sys.blacklist, &pilot), 32);
        assert!(!vector::contains(&sys.isolated_prisoners, &pilot), 33);
        assert!(fuel_amount > 0, 34);

        // Захист бази: залишаємо мінімум 100 од. палива недоторканними для роботи брами і турелей!
        assert!(sys.fuel_reserve >= fuel_amount + 100, 35);

        // Ціна заправки: собівартість 10 + 50% за зручність = 15 монет за одиницю палива
        let fuel_sell_price = (sys.ore_buy_price * 150) / 100;
        let total_cost = fuel_amount * fuel_sell_price;
        assert!(paid_coins >= total_cost, 36);

        sys.fuel_reserve = sys.fuel_reserve - fuel_amount;
        sys.earned_coins = sys.earned_coins + paid_coins;
        let _ = pilot;
    }

    // 4. ПРОХІД ДЛЯ МИРНИХ ТОРГОВЦІВ
    public fun merchant_jump(
        sys: &mut FortressSystem,
        pilot: address,
        paid_coins: u64
    ) {
        assert!(!vector::contains(&sys.blacklist, &pilot), 1);
        assert!(!vector::contains(&sys.isolated_prisoners, &pilot), 2);
        assert!(sys.gate_is_on == true, 3);
        assert!(sys.fuel_reserve >= 10, 4);
        assert!(paid_coins >= sys.jump_price, 5);

        sys.fuel_reserve = sys.fuel_reserve - 10;
        sys.earned_coins = sys.earned_coins + paid_coins;
        let _ = pilot;
    }

    // 5. СИЛОВИЙ ЗАХИСТ БРАМИ ТУРЕЛЯМИ
    public fun defend_against_attack(
        sys: &mut FortressSystem,
        attacker: address,
        is_forcing_gate: bool
    ) {
        assert!(sys.turret_is_on == true, 6);
        if (is_forcing_gate) {
            if (!vector::contains(&sys.blacklist, &attacker)) {
                vector::push_back(&mut sys.blacklist, attacker);
            };
            let _ = attacker;
        }
    }

    // 6. ЗАХИСТ СЕЙФА ТОВСТОЮ БРОНЕЮ + САМОЗНИЩЕННЯ МОНЕТ
    public fun attack_vault(
        sys: &mut FortressSystem,
        attacker: address,
        damage: u64
    ) {
        assert!(attacker != sys.owner, 7);
        if (!vector::contains(&sys.blacklist, &attacker)) {
            vector::push_back(&mut sys.blacklist, attacker);
        };

        if (sys.vault_armor > damage) {
            sys.vault_armor = sys.vault_armor - damage;
        } else {
            sys.vault_armor = 0;
            sys.earned_coins = 0;
        }
    }

    // 7. ЗАБРАТИ ЗАРОБЛЕНІ МОНЕТИ (Тільки для власника)
    public fun withdraw_coins(sys: &mut FortressSystem, caller: address): u64 {
        assert!(caller == sys.owner, 8);
        let profit = sys.earned_coins;
        sys.earned_coins = 0;
        profit
    }

    // 8. ОДНОСТОРОННЯ ТУПИКОВА В'ЯЗНИЦЯ
    public fun can_enter_prison(sys: &FortressSystem, pilot: address): bool {
        vector::contains(&sys.blacklist, &pilot)
    }

    public fun can_exit_prison(sys: &FortressSystem, pilot: address): bool {
        !vector::contains(&sys.isolated_prisoners, &pilot)
    }

    // 9. ПІДТВЕРДЖЕННЯ ЗАТРИМАННЯ МИСЛИВЦЕМ ЗЗОВНІ + ОДНОРАЗОВА НАГОРОДА
    public fun confirm_capture(
        sys: &mut FortressSystem,
        hunter: address,
        pirate: address,
        pirate_system: u64
    ) {
        assert!(!vector::contains(&sys.blacklist, &hunter), 9);
        assert!(vector::contains(&sys.blacklist, &pirate), 10);
        assert!(!vector::contains(&sys.isolated_prisoners, &pirate), 11);
        assert!(pirate_system == DEAD_END_SYSTEM_ID, 12);
        assert!(sys.earned_coins >= sys.bounty_reward, 13);

        vector::push_back(&mut sys.isolated_prisoners, pirate);
        sys.earned_coins = sys.earned_coins - sys.bounty_reward;
        let _ = hunter;
    }

    // 10. ПОВНИЙ ПЕРЕВІРОЧНИЙ ТЕСТ УСЬОГО КОМПЛЕКСУ (БІРЖА + ЗАВОД + АЗС + В'ЯЗНИЦЯ)
    #[test]
    fun test_full_fortress_refinery() {
        let owner = @0x1;
        let merchant = @0x2;
        let hunter = @0x3;
        let pirate = @0x4;
        let miner = @0x5;
        let traveler = @0x6;

        // Старт: каса 1000 монет, паливо 500
        let mut fortress = build_fortress(owner);

        // Крок А: Мирний торговець пролітає за 50 монет (каса = 1050, паливо = 490)
        merchant_jump(&mut fortress, merchant, 50);

        // Крок Б: Шахтар здає 60 тонн руди по 10 монет = 600 монет (каса = 450, склад = 60 т)
        sell_ore_to_fortress(&mut fortress, miner, 60);
        assert!(fortress.ore_storage == 60, 109);
        assert!(fortress.earned_coins == 450, 110);

        // Крок В: Завод переробляє всі 60 тонн руди в паливо (склад = 0, паливо = 490 + 60 = 550)
        refine_ore_to_fuel(&mut fortress, 60);
        assert!(fortress.ore_storage == 0, 115);
        assert!(fortress.fuel_reserve == 550, 116);

        // Крок Г: Мандрівник заправляє 60 од. палива по 15 монет (+50%!) = 900 монет!
        // Каса стає: 450 + 900 = 1350 монет (чистий навар на заправці +300 монет!)
        buy_fuel_from_fortress(&mut fortress, traveler, 60, 900);
        assert!(fortress.fuel_reserve == 490, 117);
        assert!(fortress.earned_coins == 1350, 118);

        // Крок Д: Пірат атакує, мисливець ловить його в тупику 9999 і бере 300 нагороди (каса = 1050)
        defend_against_attack(&mut fortress, pirate, true);
        confirm_capture(&mut fortress, hunter, pirate, 9999);
        assert!(fortress.earned_coins == 1050, 113);

        // Крок Е: Власник забирає 1050 монет чистого прибутку!
        let my_profit = withdraw_coins(&mut fortress, owner);
        assert!(my_profit == 1050, 114);

        debug::print(&string::utf8(b"ZAVOD I AZS PRATSYUYUT! +50% na palyvi, 1050 monet v kasi!"));
    }
    }