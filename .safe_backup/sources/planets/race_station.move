module eve_frontier_contracts::race_station {
    use sui::balance::{Self, Balance};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;

    const EInvalidRace: u64 = 1;
    const ENotOwner: u64 = 2;
    const EZeroAmount: u64 = 3;
    const EStorageFull: u64 = 4;
    const ENotEnoughOre: u64 = 5;
    const EInsufficientPayment: u64 = 6;
    const ENoFuel: u64 = 7;

    // 1: xeno, 2: golem, 3: psionic, 4: symbiont, 5: ifrit, 6: archon, 7: volt, 8: spectre
    public struct RaceStation has key {
        id: UID,
        owner: address,
        race_id: u8,
        armor: u64,
        ore_storage: u64,
        max_ore_capacity: u64,
        fuel_reserve: u64,
        parts_stock: u64,
        base_fuel_price: u64,
        vault: Balance<SUI>,
    }

    public fun build_race_station(
        race_id: u8,
        initial_deposit: Coin<SUI>,
        ctx: &mut TxContext
    ) {
        assert!(race_id >= 1 && race_id <= 8, EInvalidRace);

        // Раса 5 (Іфріт) отримує 15000 броні замість 10000
        let starting_armor = if (race_id == 5) { 15000 } else { 10000 };

        // Раса 2 (Голем) отримує склад на 6500 т замість 5000 т
        let starting_capacity = if (race_id == 2) { 6500 } else { 5000 };

        let station = RaceStation {
            id: object::new(ctx),
            owner: ctx.sender(),
            race_id,
            armor: starting_armor,
            ore_storage: 0,
            max_ore_capacity: starting_capacity,
            fuel_reserve: 500,
            parts_stock: 100,
            base_fuel_price: 15_000_000,
            vault: coin::into_balance(initial_deposit),
        };
        transfer::share_object(station);
    }

    public fun deposit_ore(station: &mut RaceStation, amount: u64) {
        assert!(amount > 0, EZeroAmount);
        assert!(station.ore_storage + amount <= station.max_ore_capacity, EStorageFull);
        station.ore_storage = station.ore_storage + amount;
    }

    // Раса 7 (Вольт) отримує +25% палива при переробці руди
    public fun refine_fuel(
        station: &mut RaceStation,
        ore_amount: u64,
        ctx: &TxContext
    ) {
        assert!(ctx.sender() == station.owner, ENotOwner);
        assert!(ore_amount > 0, EZeroAmount);
        assert!(station.ore_storage >= ore_amount, ENotEnoughOre);

        station.ore_storage = station.ore_storage - ore_amount;

        let produced_fuel = if (station.race_id == 7) {
            (ore_amount * 125) / 100
        } else {
            ore_amount
        };

        station.fuel_reserve = station.fuel_reserve + produced_fuel;
    }

    // Раса 6 (Архонт) витрачає 3 т руди на 1 запчастину замість 4 т
    public fun craft_parts(
        station: &mut RaceStation,
        parts_to_craft: u64,
        ctx: &TxContext
    ) {
        assert!(ctx.sender() == station.owner, ENotOwner);
        assert!(parts_to_craft > 0, EZeroAmount);

        let ore_needed = if (station.race_id == 6) {
            parts_to_craft * 3
        } else {
            parts_to_craft * 4
        };

        assert!(station.ore_storage >= ore_needed, ENotEnoughOre);
        station.ore_storage = station.ore_storage - ore_needed;
        station.parts_stock = station.parts_stock + parts_to_craft;
    }

    // Заправка на станції (Раса 1 Ксено та Раса 8 Спектр мають знижки, плюс -10% для своєї раси)
    public fun buy_fuel(
        station: &mut RaceStation,
        pilot_race_id: u8,
        fuel_amount: u64,
        mut payment: Coin<SUI>,
        ctx: &mut TxContext
    ) {
        assert!(pilot_race_id >= 1 && pilot_race_id <= 8, EInvalidRace);
        assert!(fuel_amount > 0, EZeroAmount);
        assert!(station.fuel_reserve >= fuel_amount, ENoFuel);

        let mut total_cost = fuel_amount * station.base_fuel_price;

        if (station.race_id == 1 || station.race_id == 8) {
            total_cost = (total_cost * 90) / 100;
        };
        if (pilot_race_id == station.race_id) {
            total_cost = (total_cost * 90) / 100;
        };

        assert!(coin::value(&payment) >= total_cost, EInsufficientPayment);

        let paid = coin::split(&mut payment, total_cost, ctx);
        balance::join(&mut station.vault, coin::into_balance(paid));
        transfer::public_transfer(payment, ctx.sender());

        station.fuel_reserve = station.fuel_reserve - fuel_amount;
    }

    public fun withdraw_vault(station: &mut RaceStation, ctx: &mut TxContext) {
        assert!(ctx.sender() == station.owner, ENotOwner);
        let amount = balance::value(&station.vault);
        assert!(amount > 0, EZeroAmount);
        let payout = coin::from_balance(balance::split(&mut station.vault, amount), ctx);
        transfer::public_transfer(payout, station.owner);
    }
}