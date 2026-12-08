import { Tabs } from "antd";
import FilmManager from "./FilmManager";
import VenueApprovals from "./VenueApprovals";

function AdminPanel() {
  const tabs = [
    { key: "films", label: "Films", children: <FilmManager /> },
    { key: "venues", label: "Venue Approvals", children: <VenueApprovals /> },
  ];

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <Tabs items={tabs} />
    </div>
  );
}

export default AdminPanel;
