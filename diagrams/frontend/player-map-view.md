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

class PlayerMapView <<View>>
class PlayerMapRoomDetailsPanel <<Component>>
class PlayerMapViewModel <<State>>

interface IPlayerMapActions <<interface>>
interface IPlayerMapWindows <<interface>>
class PlayerMapWindows

PlayerMapWindows .u.|> IPlayerMapWindows
PlayerMapWindows --> PlayerMapView

PlayerMapView --> PlayerMapViewModel
PlayerMapView --> IPlayerMapActions : onReloadPlayerMap
PlayerMapView o-- "0..1" PlayerMapRoomDetailsPanel : załadowana mapa z widocznymi komnatami
PlayerMapView --> IPlayerMapActions : onRoomSelected (kliknięcie komnaty)
PlayerMapRoomDetailsPanel --> IPlayerMapActions : onRoomDetailsClosed

note right of PlayerMapRoomDetailsPanel
    Opis komnaty pojawia się po wybraniu dostępnej komnaty.
end note

@enduml
```

</div>

![](rendered/player-map-view.svg)
