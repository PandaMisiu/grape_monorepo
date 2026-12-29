import { AppDispatch, openConfirm } from "@store/store";

export const confirmDialog =
  ({ message, title }: { message: string; title?: string }) =>
  (dispatch: AppDispatch) => {
    return new Promise<boolean>((resolve) => {
      dispatch(openConfirm({ message, title, resolver: resolve }));
    });
  };
