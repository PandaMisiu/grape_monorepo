import UserBanner from "@components/general/UserBanner";

type SidePanelProps = {
  children: React.ReactNode;
};

export default function SidePanel({ children }: SidePanelProps) {
  return (
    <div className="min-w-[300px] max-w-[300px] max-sm:min-w-[240px] max-sm:max-w-[240px] h-full bg-cst-gray-725 flex flex-col relative">
      {children}
      <div>
        <UserBanner />
      </div>
    </div>
  );
}
