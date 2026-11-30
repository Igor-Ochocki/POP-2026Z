<div hidden>

```
@startuml player-map-view
top to bottom direction
skinparam classAttributeIconSize 0
skinparam packageStyle rectangle
skinparam shadowing false
skinparam roundcorner 4
skinparam linetype polyline
skinparam nodesep 30
skinparam ranksep 40
hide empty members

title PU35 Wyświetlenie interaktywnej mapy terenu - widok

class "Widok bieżącej gry\n(poza PU35)" as CurrentGameView <<View>> <<ND>>
class PlayerMapView <<View>>
class PlayerMapCanvas <<Component>>
class PlayerRoomDetailsPanel <<Component>>
class PlayerMapViewModel <<State>>

interface IPlayerMapActions <<interface>>
interface IPlayerMapWindows <<interface>>
class PlayerMapWindows

PlayerMapWindows .u.|> IPlayerMapWindows
PlayerMapWindows --> PlayerMapView

CurrentGameView --> IPlayerMapActions : onOpenPlayerMap (PU35)
PlayerMapView --> PlayerMapViewModel : renderuje stan
PlayerMapView --> IPlayerMapActions : onRetryLoading
PlayerMapView *-- "1" PlayerMapCanvas
PlayerMapView o-- "0..1" PlayerRoomDetailsPanel : wybrana dostępna komnata
PlayerMapCanvas --> IPlayerMapActions : onRoomSelected (kliknięcie)
PlayerRoomDetailsPanel --> IPlayerMapActions : onRoomDetailsClosed

note right of PlayerMapView
    Widok wyłącznie renderuje PlayerMapViewModel
    i przekazuje zdarzenia użytkownika przez IPlayerMapActions.
    Widok nie wywołuje API, nawigacji ani logiki biznesowej.
end note

note bottom of PlayerMapCanvas
    Renderuje komnaty i przejścia ze state.map.
    Kliknięcie komnaty wywołuje onRoomSelected(roomId).
end note

note bottom of PlayerRoomDetailsPanel
    Pokazuje szczegóły wybranej komnaty tylko dla access = accessible.
    Dla access = outline renderowany jest wyłącznie zarys komnaty.
end note

note left of CurrentGameView
    Umowny widok bieżącej gry, z którego gracz otwiera PU35.
    Taki widok nie istnieje w obecnym frontendzie.
end note

@enduml
```

</div>

![](rendered/player-map-view.svg)
