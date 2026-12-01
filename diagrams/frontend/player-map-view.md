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

PlayerMapView --> PlayerMapViewModel : renderuje stan
PlayerMapView --> IPlayerMapActions : onReloadPlayerMap
PlayerMapView o-- "0..1" PlayerMapRoomDetailsPanel : wybrana dostępna komnata
PlayerMapView --> IPlayerMapActions : onRoomSelected (kliknięcie komnaty)
PlayerMapRoomDetailsPanel --> IPlayerMapActions : onRoomDetailsClosed

@enduml
```

</div>

![](rendered/player-map-view.svg)
