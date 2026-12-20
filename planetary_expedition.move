module planetary_expedition::planetary_expedition {
    use std::debug;
    use std::string::{Self, String};

    // Типи планет у зоряній системі (Кожна планета виробляє свій життєво важливий ресурс!):
    const PLANET_EARTH_BIOSPHERE: u64 = 0; // Жива біосфера: Повітря, Вода, Їжа
    const PLANET_ICE_RICH: u64 = 1;        // Крижаний світ: Кріо-кристали (для броні та скафандрів)
    const PLANET_SOLAR_ENERGY: u64 = 2;    // Пустельно-Сонячний світ: Зарядка Енерго-батарей для кораблів!
    const PLANET_ACID_RICH: u64 = 3;       // Кислотний світ: Надпотужні поклади кристалів та енергії

    // Локації виробництва:
    const LOCATION_WILDERNESS: u64 = 0;      // Дика місцевість
    const LOCATION_ORBITAL_STATION: u64 = 1; // Орбітальна станція
    const LOCATION_PLANETARY_BASE: u64 = 2;  // Наземна колонія / база (0, 0)

    // Класи одягу та скафандрів:
    const SUIT_CIVILIAN_LIGHT: u64 = 0;    // Легкий одяг (тільки для Живої планети)
    const SUIT_VACUUM_BASIC: u64 = 1;      // Базовий герметичний скафандр
    const SUIT_CRYO_THERMAL: u64 = 2;      // Кріо-скафандр (для Крижаної планети)
    const SUIT_SOLAR_COOLING: u64 = 3;     // Охолоджувальний скафандр (для Пустельно-Сонячної планети)
    const SUIT_ACID_HAZMAT: u64 = 4;       // Важкий антикислотний скафандр (для Кислотної планети)

    // 1. КАРТКА КОЛОНІСТА ТА ЙОГО КОРАБЛЯ
    public struct Explorer has drop {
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
        oxygen_tanks: u64,            // Капсули кисню (з Живої планети)
        food_rations: u64,            // Біо-пайки (з Живої планети)
        water_flasks: u64,            // Чиста вода (з Живої планети)
        crystals: u64,                // Енерго-кристали (з Крижаної планети)
        energy_cells: u64,            // НОВЕ: Заряджені енерго-батареї (з Пустельно-Сонячної планети!)

        // Стан припаркованого корабля:
        ship_hp: u64,                 // Броня корпусу корабля (максимум 1000 HP)
        ship_energy: u64,             // НОВЕ: Заряд енерго-конденсатора корабля (максимум 1000 од.)

        // Sci-Fi обладнання:
        has_plasma_cutter: bool,
        has_seismic_drill: bool,
        has_solar_collector: bool,    // НОВЕ: Термо-сонячний колектор для зарядки батарей!
        has_aero_bioreactor: bool,
        has_hydro_drone: bool,
    }

    // 2. ПОСАДКА НА ПЛАНЕТУ
    public fun land_on_planet(
        player: address,
        skin_name: String,
        planet_type: u64,
        current_ship_hp: u64,
        current_ship_energy: u64
    ): Explorer {
        assert!(current_ship_hp > 0, 1);
        assert!(planet_type <= 3, 2);

        Explorer {
            player,
            skin_name,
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
        }
    }

    // 3. ВИРОБНИЦТВО І ЕКІПІРУВАННЯ СКАФАНДРІВ (Тільки на станції чи базі!)
    public fun craft_and_equip_suit(
        hero: &mut Explorer,
        new_suit_type: u64,
        new_skin_name: String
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
        hero.skin_name = new_skin_name;
        hero.is_hermetic = (new_suit_type != SUIT_CIVILIAN_LIGHT);
    }

    // 4. ЗБІРКА SCI-FI ОБЛАДНАННЯ НА БАЗІ
    public fun fabricate_tech_device(hero: &mut Explorer, device_id: u64) {
        assert!(hero.current_location == LOCATION_PLANETARY_BASE, 80);

        if (device_id == 1) {
            assert!(!hero.has_seismic_drill && hero.crystals >= 20, 81);
            hero.crystals = hero.crystals - 20;
            hero.has_seismic_drill = true;
        } else if (device_id == 2) {
            // Термо-сонячний колектор енергії (5 кристалів)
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

    // 5. НОВЕ: ЗАРЯДКА ЕНЕРГО-БАТАРЕЙ НА ПУСТЕЛЬНО-СОНЯЧНІЙ ЧИ КИСЛОТНІЙ ПЛАНЕТІ!
    public fun harvest_solar_energy_cells(hero: &mut Explorer) {
        assert!(
            hero.planet_type == PLANET_SOLAR_ENERGY || hero.planet_type == PLANET_ACID_RICH,
            110
        );
        assert!(hero.is_hermetic == true, 111);
        assert!(hero.has_solar_collector == true, 112);
        assert!(hero.oxygen_tanks >= 1 && hero.stamina >= 15, 113);

        // На Пустельно-Сонячній планеті без охолоджувального скафандра втрачаємо 1 флягу води!
        if (hero.planet_type == PLANET_SOLAR_ENERGY && hero.suit_type != SUIT_SOLAR_COOLING) {
            assert!(hero.water_flasks >= 1, 114);
            hero.water_flasks = hero.water_flasks - 1;
        };

        hero.oxygen_tanks = hero.oxygen_tanks - 1;
        hero.stamina = hero.stamina - 15;
        hero.energy_cells = hero.energy_cells + 5; // Зарядили 5 потужних енерго-батарей!
    }

    // 6. НОВЕ: ПІДЗАРЯДКА ЕНЕРГО-КОНДЕНСАТОРА КОРАБЛЯ (1 батарея = +150 енергії корабля!)
    public fun recharge_ship_capacitor(hero: &mut Explorer, cells_to_use: u64) {
        assert!(hero.current_location == LOCATION_PLANETARY_BASE, 115);
        assert!(cells_to_use > 0 && hero.energy_cells >= cells_to_use, 116);

        hero.energy_cells = hero.energy_cells - cells_to_use;
        let new_energy = hero.ship_energy + (cells_to_use * 150);
        hero.ship_energy = if (new_energy > 1000) { 1000 } else { new_energy };
    }

    // 7. РЕМОНТ БРОНІ КОРАБЛЯ ЗА КРИСТАЛИ (1 кристал = +20 HP)
    public fun repair_landed_ship(hero: &mut Explorer, crystals_to_spend: u64) {
        assert!(hero.current_location == LOCATION_PLANETARY_BASE, 10);
        assert!(crystals_to_spend > 0 && hero.crystals >= crystals_to_spend, 11);

        hero.crystals = hero.crystals - crystals_to_spend;
        let repaired_hp = hero.ship_hp + (crystals_to_spend * 20);
        hero.ship_hp = if (repaired_hp > 1000) { 1000 } else { repaired_hp };
    }

    // 8. ТЕСТ ЕНЕРГЕТИЧНОЇ ЕКСПЕДИЦІЇ: ПУСТЕЛЬНО-СОНЯЧНА ПЛАНЕТА + ЗАРЯДКА КОРАБЛЯ ДО 1000
    #[test]
    fun test_solar_planet_ship_recharge() {
        let pilot_addr = @0x1;

        // 1. Корабель сів на Пустельно-Сонячну планету майже розрядженим (250 / 1000 енергії, корпус 900 HP)
        let mut pilot = land_on_planet(
            pilot_addr,
            string::utf8(b"Standard Jumpsuit"),
            PLANET_SOLAR_ENERGY,
            900,
            250
        );

        // 2. У цеху бази шиємо ОХОЛОДЖУВАЛЬНИЙ СКАФАНДР "Dune Mirage" (25 крист. + 2 біо)
        // і збираємо ТЕРМО-СОНЯЧНИЙ КОЛЕКТОР (5 крист.) — вода в спеку не випаровуватиметься!
        craft_and_equip_suit(&mut pilot, SUIT_SOLAR_COOLING, string::utf8(b"Dune Mirage Cooling Suit"));
        fabricate_tech_device(&mut pilot, 2);
        assert!(pilot.crystals == 0, 1101);

        // 3. Заряджаємо 5 енерго-батарей від пекельного сонця планети (вода збережена завдяки скафандру!)
        harvest_solar_energy_cells(&mut pilot);
        assert!(pilot.energy_cells == 5, 1102);
        assert!(pilot.water_flasks == 3, 1103);

        // 4. Вставляємо 5 батарей в енерго-систему корабля (+750 енергії -> 250 + 750 = 1000 / 1000)!
        recharge_ship_capacitor(&mut pilot, 5);
        assert!(pilot.ship_energy == 1000, 1104);

        debug::print(&string::utf8(b"ENERGIYA KORABLYA 1000/1000! Sonyachna planeta zaryadyla flot!"));
    }
}