import type { PositionDTO } from '@app-types/map';

export type RoomAccess = 'accessible' | 'outline';

export interface PlayerPassageDTO {
  passageId: number;
  room1Id: number;
  room2Id: number;
}

export interface PlayerRoomDTO {
  roomId: number;
  access: RoomAccess;
  position: PositionDTO;
  width: number;
  height: number;
  name: string | null;
  description: string | null;
}

export interface PlayerMapDTO {
  mapId: string;
  gameId: string;
  name: string;
  characterId: string;
  rooms: PlayerRoomDTO[];
  passages: PlayerPassageDTO[];
}

export interface PlayerMapViewModel {
  gameId: string;
  map: PlayerMapDTO | null;
  selectedRoomId: number | null;
  isLoading: boolean;
  errorMessage: string | null;
}

export interface IPlayerMapActions {
  onOpenPlayerMap(gameId: string): void;
  onRoomSelected(roomId: number): void;
  onRoomDetailsClosed(): void;
  onReloadPlayerMap(): void;
}

export interface IPlayerMapWindows {
  showPlayerMapView(gameId: string): void;
}
