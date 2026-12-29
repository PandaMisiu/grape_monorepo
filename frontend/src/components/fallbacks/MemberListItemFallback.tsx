import UserAvatar from "@components/general/UserAvatar";

export default function MemberListItemFallback() {
  return (
    <li className="w-full p-3 flex items-center justify-between bg-cst-gray-800 rounded-lg">
      <div className="flex gap-x-3 justify-center items-center">
        <UserAvatar size={"medium"} userID={undefined} />
        <div className="flex flex-col gap-y-2">
          <span className="h-6 w-30 rounded-lg bg-cst-gray-700"></span>
          <span className="h-4 w-24 rounded-md bg-cst-gray-700"></span>
        </div>
      </div>
      <div className="flex flex-col gap-y-2">
        <div className="flex justify-end">
          <div className="aspect-square bg-cst-gray-700 w-6 rounded-sm"></div>
        </div>
        <div className="flex gap-x-2">
          <span className="w-48 h-4 bg-cst-gray-700 rounded-sm"></span>
        </div>
      </div>
    </li>
  );
}
