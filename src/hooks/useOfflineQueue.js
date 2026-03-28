import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectOnline, selectQueue, enqueueAction, processQueue, setOnlineStatus } from "../store";

export function useOfflineQueue() {
  const dispatch = useDispatch();
  const isOnline = useSelector(selectOnline);
  const queue    = useSelector(selectQueue);

  const dispatchWithQueue = useCallback(
    (action) => {
      dispatch(action); // Always update UI immediately (optimistic)
      if (!isOnline) {
        dispatch(enqueueAction({ type: action.type, payload: action.payload }));
      }
    },
    [dispatch, isOnline]
  );

  const goOnline = useCallback(() => {
    dispatch(setOnlineStatus(true));
    if (queue.length > 0) {
      console.log(`[Sync] Processing ${queue.length} queued actions`);
      dispatch(processQueue());
    }
  }, [dispatch, queue]);

  const goOffline = useCallback(() => {
    dispatch(setOnlineStatus(false));
  }, [dispatch]);

  return { dispatchWithQueue, isOnline, queue, goOnline, goOffline };
}
