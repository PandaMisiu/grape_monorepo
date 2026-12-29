import ChannelTypeItem from "./ChannelTypeItem";

type PropTypes = {
  name: string;
  handlePick: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function ChannelTypePicker({ name, handlePick }: PropTypes) {
  return (
    <div className="flex flex-col gap-y-0.5">
      <ChannelTypeItem
        id="text"
        label="TEXT"
        name={name}
        value="TEXT"
        handlePick={handlePick}
      />
      <ChannelTypeItem
        id="voice"
        label="VOICE"
        name={name}
        value="VOICE"
        handlePick={handlePick}
      />
    </div>
  );
}
