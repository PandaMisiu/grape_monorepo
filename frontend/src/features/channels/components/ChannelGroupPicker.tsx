import { ChannelGroupType } from "@custom-types/types";
import { useEffect, useState } from "react";

type PropTypes = {
  channelList: Array<ChannelGroupType>;
  initialSelectedChannelGroup?: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function ChannelGroupPicker({
  channelList,
  initialSelectedChannelGroup,
  onChange,
}: PropTypes) {
  const [selectedChannelGroup, setSelectedChannelGroup] = useState("");

  useEffect(() => {
    if (initialSelectedChannelGroup) {
      setSelectedChannelGroup(initialSelectedChannelGroup);
    }
  }, [initialSelectedChannelGroup]);

  return (
    <div className="max-h-36 overflow-y-auto bg-cst-gray-800 rounded-md flex flex-col gap-y-0.5 p-1 mb-4">
      {channelList.map((channel: ChannelGroupType) => (
        <div key={channel.groupID} className="w-full">
          <input
            id={channel.groupID}
            className="appearance-none peer"
            type="radio"
            name="groupID"
            checked={selectedChannelGroup === channel.groupID}
            value={channel.groupID}
            onChange={(event) => {
              onChange(event);
              setSelectedChannelGroup(channel.groupID);
            }}
          />
          <label
            htmlFor={channel.groupID}
            className="w-full cursor-pointer inline-block h-full text-font-muted hover:bg-cst-gray-600 p-2 rounded-md peer-checked:bg-cst-gray-600 peer-checked:text-font-secondary"
          >
            {channel.groupName}
          </label>
        </div>
      ))}
    </div>
  );
}
