import MenuItem from "@components/general/MenuItem";
import ModalTitle from "../general/ModalTitle";
import { UserSettingsItemType } from "@custom-types/types";
import ManageAccountContent from "./ManageAccountContent";
import { useState } from "react";
import { logout } from "@services/userService";
import useWindowWidth from "@hooks/useWindowWidth";

export default function UserSettingsModal() {
  const [currentItem, setCurrentItem] =
    useState<UserSettingsItemType>("manageAccount");
  const width = useWindowWidth();

  function handleItemChange(item: UserSettingsItemType) {
    setCurrentItem(item);
  }

  function renderSettingsContent(item: UserSettingsItemType) {
    switch (item) {
      case "manageAccount":
        return <ManageAccountContent />;
    }
  }

  return (
    <div className="fixed inset-0 bg-cst-gray-700 px-[15dvw] py-2 max-lg:px-2">
      <div className="flex w-full h-full gap-x-2 max-sm:flex-col overflow-y-auto">
        {width < 640 && (
          <div className="pt-2 mb-3">
            <ModalTitle name="User Settings" verbal={true} />
          </div>
        )}

        <div className="flex flex-col justify-center gap-y-1 max-sm:mb-3">
          <ul className="min-w-[140px] bg-cst-gray-800 rounded-lg p-2 flex flex-col gap-y-1 justify-center max-sm:min-w-[120px]">
            <MenuItem
              onClick={() => handleItemChange("manageAccount")}
              selected={currentItem === "manageAccount"}
            >
              Account
            </MenuItem>
          </ul>
          <ul className="min-w-[140px] bg-cst-gray-800 rounded-lg p-2 flex flex-col gap-y-1 justify-center mt-1 max-sm:min-w-[120px]">
            <MenuItem
              onClick={() => logout()}
              className="hover:bg-transparent hover:!text-error-400 hover:font-bold"
            >
              Logout
            </MenuItem>
          </ul>
        </div>

        <div
          className="flex-1 font-nunito text-font-secondary overflow-y-auto"
          style={{
            maxHeight: width < 640 ? "calc(100vh - 150px)" : "100%",
          }}
        >
          {width >= 640 && (
            <div className="pt-2">
              <ModalTitle name="User Settings" verbal={true} />
            </div>
          )}
          <div className="p-2 flex flex-col">
            {renderSettingsContent(currentItem)}
          </div>
        </div>
      </div>
    </div>
  );
}
