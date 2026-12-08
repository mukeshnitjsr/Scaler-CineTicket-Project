import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { Table, Button, message } from "antd";

import { fetchAllVenues, modifyVenue } from "../../services/venueService";
import { startLoading, stopLoading } from "../../store/uiSlice";

function VenueApprovals() {
  const [venues, setVenues] = useState([]);
  const dispatch = useDispatch();

  const loadVenues = async () => {
    try {
      dispatch(startLoading());
      const response = await fetchAllVenues();
      if (response.success) {
        setVenues(response.data.map((v) => ({ ...v, key: v._id })));
      } else {
        message.error(response.message);
      }
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  const toggleApproval = async (venue) => {
    try {
      dispatch(startLoading());
      const response = await modifyVenue({
        venueId: venue._id,
        approved: !venue.approved,
      });
      if (response.success) {
        message.success(response.message);
        loadVenues();
      }
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  useEffect(() => { loadVenues(); }, []);

  const columns = [
    { title: "Venue Name", dataIndex: "venueName" },
    { title: "Location", dataIndex: "location" },
    { title: "Owner", dataIndex: "managedBy", render: (owner) => owner?.fullName || "N/A" },
    { title: "Contact", dataIndex: "contactNumber" },
    { title: "Email", dataIndex: "contactEmail" },
    { title: "Status", render: (_, record) => record.approved ? "Approved" : "Pending" },
    {
      title: "Action",
      render: (_, record) => (
        <Button onClick={() => toggleApproval(record)}>
          {record.approved ? "Revoke" : "Approve"}
        </Button>
      ),
    },
  ];

  return <Table dataSource={venues} columns={columns} scroll={{ x: true }} />;
}

export default VenueApprovals;
