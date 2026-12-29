import VerticalLine from "@components/lines/VerticalLine";
import NavBar from "@features/nav/NavBar";
import MainPanel from "@layouts/MainPanel";
import SidePanel from "@layouts/SidePanel";
import { OrbitProgress } from "react-loading-indicators";

export default function ServerFallback() {
  return (
    <>
      <div className="h-dvh w-dvw bg-background flex relative text-font-primary">
        <NavBar areServersFetched={true} />
        <SidePanel>
          <div className="h-full w-full flex justify-center items-center">
            <OrbitProgress color="#adb5bd" size="medium" />
          </div>
          <VerticalLine />
        </SidePanel>
        <div className="flex-1 flex gap-y-2.5">
          <div className="flex w-full h-full gap-x-1 flex-1">
            <MainPanel>
              <>
                <div className="min-h-14 max-h-14 w-full flex-1 flex items-center justify-between px-5">
                  <div className="font-nunito font-bold text-font-muted"></div>
                </div>
                <VerticalLine />
                <div className="h-[calc(100%-64px)] w-full flex justify-center items-center">
                  <OrbitProgress color="#adb5bd" size="medium" />
                </div>
              </>
            </MainPanel>
          </div>
        </div>
      </div>
    </>
  );
}
