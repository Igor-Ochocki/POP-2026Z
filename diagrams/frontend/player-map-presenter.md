<div hidden>

```
@startuml player-map-presenter
top to bottom direction
skinparam classAttributeIconSize 0
skinparam packageStyle rectangle
skinparam shadowing false
skinparam roundcorner 4
skinparam linetype polyline
skinparam nodesep 30
skinparam ranksep 40
hide empty members

title PU35 Wyświetlenie interaktywnej mapy terenu - prezenter

interface IPlayerMapActions <<interface>> {
    + onOpenPlayerMap(gameId: string)
    + onRoomSelected(roomId: number)
    + onRoomDetailsClosed()
    + onReloadPlayerMap()
}

interface IPlayerMapWindows <<interface>> {
    + showPlayerMapView(gameId: string)
}

class usePlayerMap <<Hook>> {
    - openPlayerMap(gameId: string)
    - loadPlayerMap(gameId: string, userId: string)
    - selectRoom(roomId: number)
}

class PlayerMapViewModel <<State>> {
    + gameId: string
    + map: PlayerMapDTO | null
    + selectedRoomId: number | null
    + isLoading: boolean
    + errorMessage: string | null
}

interface IMapsApi <<interface>> {
    + getPlayerMap(gameId: string, userId: string): Promise<PlayerMapDTO>
}

class PlayerMapDTO <<DTO>> {
    + mapId: string
    + gameId: string
    + name: string
    + characterId: string
    + rooms: PlayerRoomDTO[*]
    + passages: PlayerPassageDTO[*]
}

class PlayerRoomDTO <<DTO>> {
    + roomId: number
    + access: RoomAccess
    + position: PositionDTO
    + width: number
    + height: number
    + name: string | null
    + description: string | null
}

class PlayerPassageDTO <<DTO>> {
    + passageId: number
    + room1Id: number
    + room2Id: number
}

class PositionDTO <<DTO>> {
    + x: number
    + y: number
}

enum RoomAccess {
    accessible
    outline
}

usePlayerMap .u.|> IPlayerMapActions
usePlayerMap -u-> IPlayerMapWindows
usePlayerMap *-- "1" PlayerMapViewModel : state
PlayerMapViewModel o-- "0..1" PlayerMapDTO : map
usePlayerMap --> IMapsApi : apiClient.maps.getPlayerMap
PlayerMapDTO *-- "*" PlayerRoomDTO
PlayerMapDTO *-- "*" PlayerPassageDTO
PlayerRoomDTO *-- "1" PositionDTO
PlayerRoomDTO --> RoomAccess

note right of usePlayerMap
    Wspólny ApiError jest mapowany na errorMessage;
    onReloadPlayerMap ponawia loadPlayerMap.
end note

note bottom of IMapsApi
    GET /api/v1/games/{game_id}/map/player?user_id={user_id}
    Operacja backendu: get_player_map(game_id, user_id).
    HTTP 403 - brak postaci w grze;
    HTTP 404 - mapa nie istnieje.
end note

note bottom of PlayerMapDTO
    PlayerMapDTO jest projekcją PlayerMapSchema, odrębną
    od GameMapDTO edytora. ORM Map, Room i Passage są
    współdzielone z PU60 i PU59; PositionDTO - z PU60.
end note

note left of RoomAccess
    Dostęp wyznacza Character.access_zones.
    accessible - pełne dane; outline - pozycja i rozmiar.
    Ukryte komnaty bez dostępu są pomijane.
    Passage zwracany jest tylko między widocznymi komnatami.
end note

@enduml
```

</div>

![](rendered/player-map-presenter.svg)
