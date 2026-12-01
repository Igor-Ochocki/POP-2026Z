import { useCallback, useEffect, useState } from 'react';
import {
  generatePath,
  useMatch,
  useNavigate,
  type NavigateFunction,
} from 'react-router';
import { ApiError } from '@api/apiError';
import { apiClient } from '@api/apiClient';
import { env } from '@config/env';
import type {
  IPlayerMapActions,
  IPlayerMapWindows,
  PlayerMapViewModel,
} from '@app-types/playerMap';

const PLAYER_MAP_PATH = '/games/:gameId/map/player';
const FORBIDDEN_ERROR = 'Nie masz postaci w tej grze.';
const NOT_FOUND_ERROR = 'Nie znaleziono mapy dla tej gry.';
const LOAD_ERROR = 'Nie udało się wczytać mapy. Spróbuj ponownie.';

function createPlayerMapWindows(navigate: NavigateFunction): IPlayerMapWindows {
  return {
    showPlayerMapView: (gameId) =>
      void navigate(generatePath(PLAYER_MAP_PATH, { gameId })),
  };
}

function getLoadErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 403) {
    return FORBIDDEN_ERROR;
  }
  if (error instanceof ApiError && error.status === 404) {
    return NOT_FOUND_ERROR;
  }
  return LOAD_ERROR;
}

export function usePlayerMap(): {
  state: PlayerMapViewModel;
  actions: IPlayerMapActions;
} {
  const gameId = useMatch(PLAYER_MAP_PATH)?.params.gameId ?? '';
  const navigate = useNavigate();
  const windows = createPlayerMapWindows(navigate);
  const [reloadCount, setReloadCount] = useState(0);
  const [state, setState] = useState<PlayerMapViewModel>(() => ({
    gameId,
    map: null,
    selectedRoomId: null,
    isLoading: Boolean(gameId),
    errorMessage: null,
  }));

  const loadPlayerMap = useCallback(
    (targetGameId: string, userId: string) =>
      apiClient.maps.getPlayerMap(targetGameId, userId),
    [],
  );

  useEffect(() => {
    if (!gameId) return;
    let cancelled = false;

    loadPlayerMap(gameId, env.devUserId)
      .then((map) => {
        if (cancelled) return;
        setState((prev) => ({
          ...prev,
          gameId,
          map,
          selectedRoomId: null,
          isLoading: false,
          errorMessage: null,
        }));
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState((prev) => ({
          ...prev,
          gameId,
          map: null,
          selectedRoomId: null,
          isLoading: false,
          errorMessage: getLoadErrorMessage(error),
        }));
      });

    return () => {
      cancelled = true;
    };
  }, [gameId, loadPlayerMap, reloadCount]);

  const openPlayerMap = (targetGameId: string) =>
    windows.showPlayerMapView(targetGameId);

  const selectRoom = (roomId: number) => {
    setState((prev) => {
      const room = prev.map?.rooms.find(
        (candidate) => candidate.roomId === roomId,
      );
      return {
        ...prev,
        selectedRoomId: room?.access === 'accessible' ? roomId : null,
      };
    });
  };

  const viewMatchesRoute = state.gameId === gameId;
  const viewState: PlayerMapViewModel = {
    ...state,
    gameId: gameId || state.gameId,
    map: viewMatchesRoute ? state.map : null,
    selectedRoomId: viewMatchesRoute ? state.selectedRoomId : null,
    isLoading: state.isLoading || Boolean(gameId && state.gameId !== gameId),
    errorMessage: viewMatchesRoute ? state.errorMessage : null,
  };

  const actions: IPlayerMapActions = {
    onOpenPlayerMap: openPlayerMap,
    onRoomSelected: selectRoom,
    onRoomDetailsClosed: () =>
      setState((prev) => ({ ...prev, selectedRoomId: null })),
    onReloadPlayerMap: () => {
      if (!gameId) return;
      setState((prev) => ({
        ...prev,
        gameId,
        map: null,
        selectedRoomId: null,
        isLoading: true,
        errorMessage: null,
      }));
      setReloadCount((count) => count + 1);
    },
  };

  return {
    state: viewState,
    actions,
  };
}
