import Button from '@components/Button/Button';
import Card from '@components/Card/Card';
import FormSection from '@components/FormSection/FormSection';
import PageHeader from '@components/PageHeader/PageHeader';
import { usePlayerMap } from '@hooks/usePlayerMap';
import type { IPlayerMapActions, PlayerRoomDTO } from '@app-types/playerMap';
import './PlayerMapView.css';

interface MapBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

interface PlayerMapRoomDetailsPanelProps {
  selectedRoom: PlayerRoomDTO | null;
  actions: IPlayerMapActions;
}

const ROOM_LABEL_PADDING_X = 8;

function estimateRoomLabelWidth(text: string, fontSize = 14): number {
  return text.length * fontSize * 0.56;
}

function getMapBounds(rooms: PlayerRoomDTO[]): MapBounds {
  return rooms.reduce<MapBounds>(
    (current, room) => ({
      minX: Math.min(current.minX, room.position.x),
      minY: Math.min(current.minY, room.position.y),
      maxX: Math.max(current.maxX, room.position.x + room.width),
      maxY: Math.max(current.maxY, room.position.y + room.height),
    }),
    {
      minX: Number.POSITIVE_INFINITY,
      minY: Number.POSITIVE_INFINITY,
      maxX: Number.NEGATIVE_INFINITY,
      maxY: Number.NEGATIVE_INFINITY,
    },
  );
}

function getMapViewBox(bounds: MapBounds): string {
  const padding = 24;
  const width = Math.max(bounds.maxX - bounds.minX + padding * 2, 1);
  const height = Math.max(bounds.maxY - bounds.minY + padding * 2, 1);

  return `${bounds.minX - padding} ${bounds.minY - padding} ${width} ${height}`;
}

function PlayerMapRoomDetailsPanel({
  selectedRoom,
  actions,
}: PlayerMapRoomDetailsPanelProps) {
  return (
    <aside
      className='player-map-view__panel'
      aria-label='Szczegóły komnaty i legenda'
    >
      <FormSection title='Szczegóły komnaty'>
        {selectedRoom ? (
          <div className='player-map-view__details'>
            <div className='player-map-view__details-header'>
              <h3>{selectedRoom.name ?? 'Komnata'}</h3>
              <Button variant='secondary' onClick={actions.onRoomDetailsClosed}>
                Zamknij
              </Button>
            </div>
            <p>{selectedRoom.description || 'Brak opisu komnaty.'}</p>
          </div>
        ) : (
          <p>Kliknij dostępną komnatę, aby zobaczyć jej szczegóły.</p>
        )}
      </FormSection>

      <FormSection title='Legenda'>
        <ul className='player-map-view__legend'>
          <li>
            <span className='player-map-view__legend-swatch player-map-view__legend-swatch--accessible' />
            Dostępna komnata
          </li>
          <li>
            <span className='player-map-view__legend-swatch player-map-view__legend-swatch--outline' />
            Zarys bez szczegółów
          </li>
          <li>
            <span
              className='player-map-view__legend-passage'
              aria-hidden='true'
            />
            Przejście - linia przerywana
          </li>
        </ul>
      </FormSection>
    </aside>
  );
}

export function PlayerMapView() {
  const { state, actions } = usePlayerMap();
  const map = state.map;
  const rooms = map?.rooms ?? [];
  const roomsById = new Map(rooms.map((room) => [room.roomId, room]));
  const selectedRoom =
    rooms.find(
      (room) =>
        room.roomId === state.selectedRoomId && room.access === 'accessible',
    ) ?? null;
  const bounds = rooms.length > 0 ? getMapBounds(rooms) : null;

  return (
    <section className='player-map-view'>
      <Card>
        <PageHeader
          title='Mapa gracza'
          subtitle={map?.name}
          aside={
            <Button
              variant='outline'
              onClick={actions.onReloadPlayerMap}
              disabled={state.isLoading || !state.gameId}
            >
              Odśwież mapę
            </Button>
          }
        />

        {state.isLoading && (
          <p className='player-map-view__status' role='status'>
            Wczytywanie mapy...
          </p>
        )}

        {!state.isLoading && state.errorMessage && (
          <div className='player-map-view__error' role='alert'>
            <p>{state.errorMessage}</p>
            <Button variant='outline' onClick={actions.onReloadPlayerMap}>
              Spróbuj ponownie
            </Button>
          </div>
        )}

        {!state.isLoading && !state.errorMessage && map && (
          <>
            {rooms.length === 0 ? (
              <p className='player-map-view__status' role='status'>
                Brak widocznych komnat na mapie.
              </p>
            ) : (
              <div className='player-map-view__content'>
                <svg
                  className='player-map-view__map'
                  viewBox={bounds ? getMapViewBox(bounds) : undefined}
                  role='group'
                  aria-label='Interaktywna mapa komnat'
                >
                  <defs>
                    {rooms
                      .filter(
                        (room) => room.access === 'accessible' && room.name,
                      )
                      .map((room) => (
                        <clipPath
                          key={`clip-room-${room.roomId}`}
                          id={`player-room-clip-${room.roomId}`}
                        >
                          <rect
                            x={room.position.x}
                            y={room.position.y}
                            width={Math.max(0, room.width)}
                            height={Math.max(0, room.height)}
                          />
                        </clipPath>
                      ))}
                  </defs>
                  {bounds && (
                    <rect
                      className='player-map-view__container'
                      x={bounds.minX - 24}
                      y={bounds.minY - 24}
                      width={bounds.maxX - bounds.minX + 48}
                      height={bounds.maxY - bounds.minY + 48}
                    />
                  )}
                  {map.passages.map((passage) => {
                    const room1 = roomsById.get(passage.room1Id);
                    const room2 = roomsById.get(passage.room2Id);
                    if (!room1 || !room2) return null;

                    const room1Center = {
                      x: room1.position.x + room1.width / 2,
                      y: room1.position.y + room1.height / 2,
                    };
                    const room2Center = {
                      x: room2.position.x + room2.width / 2,
                      y: room2.position.y + room2.height / 2,
                    };
                    const dx = room2Center.x - room1Center.x;
                    const dy = room2Center.y - room1Center.y;
                    const room1Scale = Math.min(
                      dx === 0
                        ? Number.POSITIVE_INFINITY
                        : room1.width / 2 / Math.abs(dx),
                      dy === 0
                        ? Number.POSITIVE_INFINITY
                        : room1.height / 2 / Math.abs(dy),
                    );
                    const room2Scale = Math.min(
                      dx === 0
                        ? Number.POSITIVE_INFINITY
                        : room2.width / 2 / Math.abs(dx),
                      dy === 0
                        ? Number.POSITIVE_INFINITY
                        : room2.height / 2 / Math.abs(dy),
                    );

                    return (
                      <line
                        key={passage.passageId}
                        className='player-map-view__passage'
                        x1={room1Center.x + dx * room1Scale}
                        y1={room1Center.y + dy * room1Scale}
                        x2={room2Center.x - dx * room2Scale}
                        y2={room2Center.y - dy * room2Scale}
                      />
                    );
                  })}

                  {rooms.map((room) => {
                    const isAccessible = room.access === 'accessible';
                    const isSelected = room.roomId === state.selectedRoomId;
                    const roomLabel =
                      room.name ?? `Niedostępna komnata ${room.roomId}`;
                    const selectRoom = () =>
                      actions.onRoomSelected(room.roomId);
                    const maxTextWidth = Math.max(
                      0,
                      room.width - ROOM_LABEL_PADDING_X * 2,
                    );
                    const shouldShrink =
                      maxTextWidth > 0 &&
                      estimateRoomLabelWidth(room.name ?? '') > maxTextWidth;

                    return (
                      <g
                        key={room.roomId}
                        className={`player-map-view__room-group player-map-view__room-group--${room.access}${
                          isSelected
                            ? ' player-map-view__room-group--selected'
                            : ''
                        }`}
                        role={isAccessible ? 'button' : 'img'}
                        tabIndex={isAccessible ? 0 : undefined}
                        aria-label={
                          isAccessible
                            ? roomLabel
                            : `Niedostępna komnata ${room.roomId}`
                        }
                        aria-pressed={isAccessible ? isSelected : undefined}
                        onClick={isAccessible ? selectRoom : undefined}
                        onKeyDown={
                          isAccessible
                            ? (event) => {
                                if (
                                  event.key === 'Enter' ||
                                  event.key === ' '
                                ) {
                                  event.preventDefault();
                                  selectRoom();
                                }
                              }
                            : undefined
                        }
                      >
                        <rect
                          className='player-map-view__room'
                          x={room.position.x}
                          y={room.position.y}
                          width={room.width}
                          height={room.height}
                        />
                        {isAccessible && room.name && (
                          <g clipPath={`url(#player-room-clip-${room.roomId})`}>
                            <text
                              className='player-map-view__room-label'
                              x={room.position.x + ROOM_LABEL_PADDING_X}
                              y={
                                room.position.y +
                                Math.min(20, Math.max(14, room.height - 6))
                              }
                              textLength={
                                shouldShrink ? maxTextWidth : undefined
                              }
                              lengthAdjust={
                                shouldShrink ? 'spacingAndGlyphs' : undefined
                              }
                            >
                              {room.name}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>

                <PlayerMapRoomDetailsPanel
                  selectedRoom={selectedRoom}
                  actions={actions}
                />
              </div>
            )}
          </>
        )}
      </Card>
    </section>
  );
}
