import { ServerMember } from "@custom-types/types";
import { RootState } from "@store/store";
import { useSelector } from "react-redux";
import MemberListItem from "./MemberListItem";
import MemberListItemFallback from "@components/fallbacks/MemberListItemFallback";
import { useParams } from "react-router-dom";

export default function MembersContent() {
  const { serverID } = useParams();

  const { members } = useSelector(
    (state: RootState) => state.server[serverID!]
  );

  if (!members) {
    return (
      <div className="flex flex-col gap-y-2">
        {Array.from({ length: 10 }).map((_, index) => (
          <MemberListItemFallback key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <ul className="w-full max-h-[70%] h-full overflow-y-auto flex flex-col gap-y-1">
        {members.map((member: ServerMember) => (
          <MemberListItem
            key={member.memberID}
            userID={member.userID}
            joinedAt={member.joinedAt}
          />
        ))}
      </ul>
    </div>
  );
}
