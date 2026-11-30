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
    + onRetryLoading()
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

class ApiError <<Error>> {
    + status: number | null
}

interface IMapsApi <<interface>> {
    + getPlayerMap(gameId: string, userId: string): Promise<PlayerMapDTO>
}

class mapsApi <<API module>>
class httpClient <<AxiosInstance>> {
    baseURL = env.apiUrl + /api/v1
}
class env <<config>> {
    + apiUrl: string
    + devUserId: string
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
usePlayerMap ..> ApiError : handles
usePlayerMap ..> env : env.devUserId
mapsApi .u.|> IMapsApi
mapsApi --> httpClient
httpClient ..> env : env.apiUrl
PlayerMapDTO *-- "*" PlayerRoomDTO
PlayerMapDTO *-- "*" PlayerPassageDTO
PlayerRoomDTO *-- "1" PositionDTO
PlayerRoomDTO --> RoomAccess

note right of usePlayerMap
    onOpenPlayerMap korzysta z IPlayerMapWindows,
    aby przejść do widoku mapy. Mapa jest pobierana
    dopiero po otwarciu własnego widoku, a nie przy
    montowaniu hooka w innym widoku.
    gameId pochodzi z bieżącej gry.
    userId pochodzi z env.devUserId do czasu wdrożenia logowania.
end note

note bottom of IMapsApi
    GET /api/v1/games/{game_id}/map/player?user_id={user_id}
    Operacja backendu: get_player_map(game_id, user_id).
    ApiError status 403 - brak postaci w grze;
    status 404 - mapa nie istnieje.
end note

note bottom of env
    env.apiUrl pochodzi z VITE_API_URL
    Wartość nie zawiera /api/v1 ani końcowego ukośnika;
    ten prefiks dopisuje httpClient.
    env.devUserId pochodzi z VITE_DEV_USER_ID
    (domyślnie dev-user) do czasu wdrożenia logowania.
end note

note bottom of PlayerMapDTO
    Nowe DTO PU35 używają camelCase.
    Moduł API mapuje payload backendu snake_case na DTO.
    ID komnaty i przejścia są liczbami; mapId, gameId
    i characterId są tekstem.
    Backend zwraca filtrowany PlayerMapSchema na bazie
    Character.access_zones. ORM Map, Room i Passage są
    współdzielone z PU60 i PU59; PlayerMapDTO jest osobną
    frontendową projekcją odpowiedzi, nie GameMapDTO.
    PositionDTO jest współdzielone z DTO mapy PU60.
end note

note left of RoomAccess
    accessible - szczegóły komnaty są dostępne.
    outline - dostępne są tylko pozycja i rozmiar.
    Backend pomija ukryte komnaty bez uprawnień.
end note

@enduml
```

</div>

![](rendered/player-map-presenter.svg)
