/// Бойова модифікація торгового поста EVE Frontier:
/// Перетворює стандартний список доступу на "Чорний список піратів" + "Режим бойової тривоги".
module eve_frontier_contracts::allowlist;

use character::identity;
use core::entity::Entity;
use core::request::{Self, Request};
use core::requirement::{Self, Requirement};
use sui::bcs;
use sui::table::{Self, Table};

#[error(code = 0)]
const ENotYourCharacter: vector<u8> = b"The character does not belong to the sender";
#[error(code = 1)]
const EWrongAllowlist: vector<u8> = b"This is not the allowlist the requirement names";
#[error(code = 2)]
const EPlayerIsBlacklisted: vector<u8> = b"Access denied: pirate is on the station blacklist";
#[error(code = 3)]
const EStationUnderAttack: vector<u8> = b"Alert mode active: civilian transit paused during attack";

/// Головний реєстр безпеки споруди (Чорний список піратів + прапорець тривоги)
public struct Allowlist has key {
    id: UID,
    is_under_attack: bool,
    members: Table<ID, bool>,
}

/// Ключ адміністратора станції
public struct AllowlistAdminCap has key, store {
    id: UID,
    allowlist_id: ID,
}

/// Тип вимоги для налаштування споруди в грі
public struct OnAllowlist has drop {
    allowlist_id: ID,
}

/// Створення системи безпеки станції (спочатку тривога вимкнена, чорний список порожній)
public fun create(ctx: &mut TxContext): AllowlistAdminCap {
    let allowlist = Allowlist {
        id: object::new(ctx),
        is_under_attack: false,
        members: table::new(ctx),
    };
    let cap = AllowlistAdminCap { id: object::new(ctx), allowlist_id: object::id(&allowlist) };
    transfer::share_object(allowlist);
    cap
}

/// Додати пірата чи порушника в чорний список станції
public fun add(allowlist: &mut Allowlist, cap: &AllowlistAdminCap, character_id: ID) {
    assert!(cap.allowlist_id == object::id(allowlist), EWrongAllowlist);
    if (!allowlist.members.contains(character_id)) {
        allowlist.members.add(character_id, true);
    }
}

/// Прибрати гравця з чорного списку (помилування / сплата штрафу)
public fun remove(allowlist: &mut Allowlist, cap: &AllowlistAdminCap, character_id: ID) {
    assert!(cap.allowlist_id == object::id(allowlist), EWrongAllowlist);
    if (allowlist.members.contains(character_id)) {
        allowlist.members.remove(character_id);
    }
}

/// НОВЕ: Увімкнути або вимкнути режим бойової тривоги (карантин для захисту мирних гравців)
public fun set_alert_mode(allowlist: &mut Allowlist, cap: &AllowlistAdminCap, under_attack: bool) {
    assert!(cap.allowlist_id == object::id(allowlist), EWrongAllowlist);
    allowlist.is_under_attack = under_attack;
}

/// Перевірка, чи перебуває персонаж у чорному списку
public fun contains(allowlist: &Allowlist, character_id: ID): bool {
    allowlist.members.contains(character_id)
}

/// Перевірка, чи увімкнено зараз режим бойової тривоги
public fun is_alert_active(allowlist: &Allowlist): bool {
    allowlist.is_under_attack
}

/// Прив'язка вимоги до споруди власника
public fun on_allowlist_requirement(allowlist_id: ID): Requirement {
    requirement::from_config(option::none(), OnAllowlist { allowlist_id })
}

/// Головна перевірка, яку виконує споруда в космосі при кожному підльоті гравця:
public fun assert_on_allowlist(
    req: &mut Request,
    allowlist: &Allowlist,
    character: &Entity,
    ctx: &TxContext,
) {
    let (requirement, frame) = req.take_next(internal::permit<OnAllowlist>());
    let allowlist_id = bcs::new(requirement.data()).peel_address().to_id();
    assert!(object::id(allowlist) == allowlist_id, EWrongAllowlist);
    assert!(identity::owner(character) == ctx.sender(), ENotYourCharacter);

    // 1. ЗАПОБІЖНИК БОЙОВОЇ ТРИВОГИ: під час нападу доступ закрито для безпеки мирних!
    assert!(!allowlist.is_under_attack, EStationUnderAttack);

    // 2. ЧОРНИЙ СПИСОК ПІРАТІВ: пускаємо ВСІХ мирних, ОКРІМ тих, хто в списку порушників!
    assert!(!allowlist.members.contains(character.id()), EPlayerIsBlacklisted);

    request::destroy_empty_frame(frame);
}

public fun allowlist_id(cap: &AllowlistAdminCap): ID { cap.allowlist_id }
