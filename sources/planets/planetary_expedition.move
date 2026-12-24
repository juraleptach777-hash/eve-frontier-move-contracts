module eve_frontier_contracts::planetary_expedition {
    use eve_frontier_contracts::ship::{Self, Ship};
    use std::string::{Self, String};

    // Типи планет у зоряній системі:
    const PLANET_EARTH_BIOSPHERE: u64 = 0; // Жива біосфера: Повітря, Вода, Їжа
    const PLANET_ICE_RICH: u64 = 1;        // Крижаний світ: Кріо-кристали
    const PLANET_SOLAR_ENERGY: u64 = 2;    // Пустельно-Сонячний світ: Зарядка Енерго-батарей
    const PLANET_ACID_RICH: u64 = 3;       // Кислотний світ: Надпотужні поклади

    // Локації виробництва:
    const LOCATION_WILDERNESS: u64 = 0;      // Дика місцевість
    const LOCATION_ORBITAL_STATION: u64 = 1; // Орбітальна станція
    const LOCATION_PLANETARY_BASE: u64 = 2;  // Наземна колонія / база (0, 0)

    // Класи одягу та скафандрів:
    const SUIT_CIVILIAN_LIGHT: u64 = 0;    // Легкий одяг (тільки для Живої планети)
    const SUIT_VACUUM_BASIC: u64 = 1;      // Базовий герметичний скафандр
    const SUIT_CRYO_THERMAL: u64 = 2;      // Кріо-скафандр (для Крижаної планети)
    const SUIT_SOLAR_COOLING: u64 = 3;     // Охолоджувальний скафандр (для Пустельно-Сонячної планети)
    const SUIT_ACID_HAZMAT: u64 = 4;       // Важкий антикислотний екзоскафандр (для Кислотної планети)

    // 1. КАРТКА ПЕРСОНАЖА-КОЛОНІСТА (Тепер це реальний NFT-об'єкт у твоєму гаманці!)
    public struct Explorer has key, store {
        id: UID,                      // Унікальний паспорт персонажа в блокчейні Sui
        player: address,              // Власник персонажа
        skin_name: String,            // Візуальний скін костюма
        suit_type: u64,               // Клас скафандра (0..4)
        is_hermetic: bool,            // Герметизація
        planet_type: u64,             // Поточна планета (0..3)
        current_location: u64,        // 0 = поле, 1 = орбітальна станція, 2 = база (0, 0)
        health: u64,                  // Здоров'я персонажа (100 HP)
        pos_x: u64,                   // Координата X
        pos_y: u64,                   // Координата Y
        stamina: u64,                 // Витривалість (100)

        // Життєві, будівельні та енергетичні ресурси:
        oxygen_tanks: u64,            // Капсули кисню
        food_rations: u64,            // Біо-пайки
        water_flasks: u64,            // Чиста вода
        crystals: u64,                // Енерго-кристали
        energy_cells: u64,            // Заряджені енерго-батареї

        // Стан припаркованого корабля:
        ship_hp: u64,                 // Броня корпусу корабля (максимум 1000 HP)
        ship_energy: u64,             // Заряд енерго-конденсатора корабля (максимум 1000 од.)

        // Sci-Fi обладнання:
        has_plasma_cutter: bool,
        has_seismic_drill: bool,
        has_solar_collector: bool,
        has_aero_bioreactor: bool,
        has_hydro_drone: bool,
    }

    // 2. ПОСАДКА НА ПЛАНЕТУ (Створює персонажа і відправляє його прямо в твій гаманець!)
    public entry fun land_on_planet(
        skin_name_bytes: vector<u8>,
        planet_type: u64,
        current_ship_hp: u64,
        current_ship_energy: u64,
        ctx: &mut TxContext
    ) {
        assert!(current_ship_hp > 0, 1);
        assert!(planet_type <= 3, 2);

        let sender = ctx.sender();
        let explorer = Explorer {
            id: object::new(ctx),
            player: sender,
            skin_name: string::utf8(skin_name_bytes),
            suit_type: SUIT_CIVILIAN_LIGHT,
            is_hermetic: false,
            planet_type,
            current_location: LOCATION_PLANETARY_BASE,
            health: 100,
            pos_x: 0,
            pos_y: 0,
            stamina: 100,
            oxygen_tanks: 3,
            food_rations: 4,
            water_flasks: 3,
            crystals: 30,
            energy_cells: 0,
            ship_hp: current_ship_hp,
            ship_energy: current_ship_energy,
            has_plasma_cutter: true,
            has_seismic_drill: false,
            has_solar_collector: false,
            has_aero_bioreactor: false,
            has_hydro_drone: false,
        };

        // Відправляємо створеного персонажа прямо на твій криптогаманець!
        transfer::transfer(explorer, sender);
    }

    // 3. ВИРОБНИЦТВО І ЕКІПІРУВАННЯ СКАФАНДРІВ (Тільки на станції чи базі!)
    public entry fun craft_and_equip_suit(
        hero: &mut Explorer,
        new_suit_type: u64,
        new_skin_name_bytes: vector<u8>
    ) {
        assert!(
            hero.current_location == LOCATION_ORBITAL_STATION ||
            hero.current_location == LOCATION_PLANETARY_BASE,
            100
        );
        assert!(new_suit_type <= 4, 101);

        if (new_suit_type == SUIT_VACUUM_BASIC) {
            assert!(hero.crystals >= 10, 102);
            hero.crystals = hero.crystals - 10;
        } else if (new_suit_type == SUIT_CRYO_THERMAL || new_suit_type == SUIT_SOLAR_COOLING) {
            assert!(hero.crystals >= 25 && hero.food_rations >= 2, 103);
            hero.crystals = hero.crystals - 25;
            hero.food_rations = hero.food_rations - 2;
        } else if (new_suit_type == SUIT_ACID_HAZMAT) {
            assert!(hero.crystals >= 50 && hero.food_rations >= 5, 104);
            hero.crystals = hero.crystals - 50;
            hero.food_rations = hero.food_rations - 5;
        };

        hero.suit_type = new_suit_type;
        hero.skin_name = string::utf8(new_skin_name_bytes);
        hero.is_hermetic = (new_suit_type != SUIT_CIVILIAN_LIGHT);
    }

    // 4. ЗБІРКА SCI-FI ОБЛАДНАННЯ НА БАЗІ
    public entry fun fabricate_tech_device(hero: &mut Explorer, device_id: u64) {
        assert!(hero.current_location == LOCATION_PLANETARY_BASE, 80);

        if (device_id == 1) {
            assert!(!hero.has_seismic_drill && hero.crystals >= 20, 81);
            hero.crystals = hero.crystals - 20;
            hero.has_seismic_drill = true;
        } else if (device_id == 2) {
            assert!(!hero.has_solar_collector && hero.crystals >= 5, 82);
            hero.crystals = hero.crystals - 5;
            hero.has_solar_collector = true;
        } else if (device_id == 3) {
            assert!(!hero.has_aero_bioreactor && hero.crystals >= 10, 83);
            hero.crystals = hero.crystals - 10;
            hero.has_aero_bioreactor = true;
        } else if (device_id == 4) {
            assert!(!hero.has_hydro_drone && hero.crystals >= 5, 84);
            hero.crystals = hero.crystals - 5;
            hero.has_hydro_drone = true;
        };
    }

    // 5. ЗАРЯДКА ЕНЕРГО-БАТАРЕЙ НА ПУСТЕЛЬНО-СОНЯЧНІЙ ЧИ КИСЛОТНІЙ ПЛАНЕТІ
    public entry fun harvest_solar_energy_cells(hero: &mut Explorer) {
        assert!(
            hero.planet_type == PLANET_SOLAR_ENERGY || hero.planet_type == PLANET_ACID_RICH,
            110
        );
        assert!(hero.is_hermetic == true, 111);
        assert!(hero.has_solar_collector == true, 112);
        assert!(hero.oxygen_tanks >= 1 && hero.stamina >= 15, 113);

        if (hero.planet_type == PLANET_SOLAR_ENERGY && hero.suit_type != SUIT_SOLAR_COOLING) {
            assert!(hero.water_flasks >= 1, 114);
            hero.water_flasks = hero.water_flasks - 1;
        };

        hero.oxygen_tanks = hero.oxygen_tanks - 1;
        hero.stamina = hero.stamina - 15;
        hero.energy_cells = hero.energy_cells + 5;
    }

    // 6. ПІДЗАРЯДКА ЕНЕРГО-КОНДЕНСАТОРА КОРАБЛЯ
    public entry fun recharge_ship_capacitor(hero: &mut Explorer, cells_to_use: u64) {
        assert!(hero.current_location == LOCATION_PLANETARY_BASE, 115);
        assert!(cells_to_use > 0 && hero.energy_cells >= cells_to_use, 116);

        hero.energy_cells = hero.energy_cells - cells_to_use;
        let new_energy = hero.ship_energy + (cells_to_use * 150);
        hero.ship_energy = if (new_energy > 1000) { 1000 } else { new_energy };
    }

    // 7. РЕМОНТ БРОНІ КОРАБЛЯ ЗА КРИСТАЛИ
    public entry fun repair_landed_ship(hero: &mut Explorer, crystals_to_spend: u64) {
        assert!(hero.current_location == LOCATION_PLANETARY_BASE, 10);
        assert!(crystals_to_spend > 0 && hero.crystals >= crystals_to_spend, 11);

        hero.crystals = hero.crystals - crystals_to_spend;
        let repaired_hp = hero.ship_hp + (crystals_to_spend * 20);
        hero.ship_hp = if (repaired_hp > 1000) { 1000 } else { repaired_hp };
    }

    public entry fun mine_crystals(hero: &mut Explorer) { assert!(hero.stamina >= 10, 101); hero.stamina = hero.stamina - 10; hero.crystals = hero.crystals + 15; }
    public entry fun rest_and_recover(hero: &mut Explorer) { hero.stamina = 100; }

    public fun load_crystals_to_ship(hero: &mut Explorer, player_ship: &mut Ship, amount: u64) { assert!(hero.current_location == LOCATION_PLANETARY_BASE || hero.current_location == LOCATION_ORBITAL_STATION, 120); assert!(amount > 0 && hero.crystals >= amount, 121); hero.crystals = hero.crystals - amount; ship::add_ore(player_ship, amount); }
}
