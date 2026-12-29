import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { AppDispatch, RootState } from "@store/store";
import { fetchUsersByIds } from "@store/slices/userRegistry";

export function useEnsureUsersFetched(userIDs: string[]) {
  const dispatch = useDispatch<AppDispatch>();
  const existingUsers = useSelector(
    (state: RootState) => state.userRegistry.users
  );

  useEffect(() => {
    if (!userIDs) return;
    const missing = userIDs.filter((id) => !existingUsers[id]);
    if (missing && missing.length > 0) {
      dispatch(fetchUsersByIds(missing));
    }
  }, [userIDs, existingUsers, dispatch]);
}
