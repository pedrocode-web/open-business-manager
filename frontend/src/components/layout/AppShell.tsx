import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export const AppShell = () => (
  <div className="min-h-screen xl:flex">
    <Sidebar />
    <div className="flex-1">
      <div className="mx-auto min-h-screen max-w-[1600px] p-4 md:p-6">
        <Header />
        <main className="pb-24">
          <Outlet />
        </main>
      </div>
    </div>
  </div>
);
