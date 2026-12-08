import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Table, Button, Modal, Form, Input, Select, Row, Col, Tabs, message } from "antd";
import { EditOutlined, DeleteOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import moment from "moment";

import { fetchVenuesByVendor, createVenue, modifyVenue, removeVenue } from "../../services/venueService";
import { fetchAllFilms } from "../../services/filmService";
import { createScreening, modifyScreening, removeScreening, fetchScreeningsByVenue } from "../../services/screeningService";
import { startLoading, stopLoading } from "../../store/uiSlice";

const { TextArea } = Input;

function VendorPanel() {
  const { currentUser } = useSelector((state) => state.session);
  const [venues, setVenues] = useState([]);
  const [venueModalOpen, setVenueModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [screeningModalOpen, setScreeningModalOpen] = useState(false);
  const [activeVenue, setActiveVenue] = useState(null);
  const [venueFormMode, setVenueFormMode] = useState("add");

  const [screeningView, setScreeningView] = useState("list");
  const [screenings, setScreenings] = useState([]);
  const [films, setFilms] = useState([]);
  const [activeScreening, setActiveScreening] = useState(null);

  const dispatch = useDispatch();

  const loadVenues = async () => {
    try {
      dispatch(startLoading());
      const response = await fetchVenuesByVendor(currentUser._id);
      if (response.success) setVenues(response.data.map((v) => ({ ...v, key: v._id })));
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
    }
  };

  const loadScreenings = async (venueId) => {
    const [filmRes, screeningRes] = await Promise.all([
      fetchAllFilms(),
      fetchScreeningsByVenue({ venueId }),
    ]);
    if (filmRes.success) setFilms(filmRes.data);
    if (screeningRes.success) setScreenings(screeningRes.data);
  };

  useEffect(() => { loadVenues(); }, []);

  const handleVenueSubmit = async (values) => {
    try {
      dispatch(startLoading());
      const response = venueFormMode === "add"
        ? await createVenue({ ...values, managedBy: currentUser._id })
        : await modifyVenue({ ...values, venueId: activeVenue._id });

      if (response.success) {
        message.success(response.message);
        loadVenues();
        setVenueModalOpen(false);
      } else {
        message.error(response.message);
      }
      setActiveVenue(null);
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  const handleVenueDelete = async () => {
    try {
      dispatch(startLoading());
      const response = await removeVenue(activeVenue._id);
      if (response.success) { message.success(response.message); loadVenues(); }
      setActiveVenue(null);
      setDeleteModalOpen(false);
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  const handleScreeningSubmit = async (values) => {
    try {
      dispatch(startLoading());
      const response = screeningView === "add"
        ? await createScreening({ ...values, venue: activeVenue._id })
        : await modifyScreening({ ...values, screeningId: activeScreening._id, venue: activeVenue._id });

      if (response.success) {
        message.success(response.message);
        loadScreenings(activeVenue._id);
        setScreeningView("list");
      } else {
        message.error(response.message);
      }
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  const handleScreeningDelete = async (id) => {
    try {
      dispatch(startLoading());
      const response = await removeScreening({ screeningId: id });
      if (response.success) { message.success(response.message); loadScreenings(activeVenue._id); }
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  const venueColumns = [
    { title: "Name", dataIndex: "venueName" },
    { title: "Location", dataIndex: "location" },
    { title: "Contact", dataIndex: "contactNumber" },
    { title: "Email", dataIndex: "contactEmail" },
    { title: "Status", render: (_, r) => r.approved ? "Approved" : "Pending" },
    {
      title: "Actions",
      render: (_, record) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Button icon={<EditOutlined />} onClick={() => { setActiveVenue(record); setVenueFormMode("edit"); setVenueModalOpen(true); }} />
          <Button danger icon={<DeleteOutlined />} onClick={() => { setActiveVenue(record); setDeleteModalOpen(true); }} />
          {record.approved && (
            <Button onClick={() => { setActiveVenue(record); setScreeningModalOpen(true); loadScreenings(record._id); }}>
              Screenings
            </Button>
          )}
        </div>
      ),
    },
  ];

  const screeningColumns = [
    { title: "Label", dataIndex: "label" },
    { title: "Date", dataIndex: "screeningDate", render: (v) => moment(v).format("DD MMM YYYY") },
    { title: "Time", dataIndex: "startTime", render: (v) => moment(v, "HH:mm").format("hh:mm A") },
    { title: "Film", dataIndex: "film", render: (f) => f?.name || "N/A" },
    { title: "Price", dataIndex: "pricePerSeat" },
    { title: "Capacity", dataIndex: "capacity" },
    { title: "Available", render: (_, r) => r.capacity - (r.reservedSeats?.length || 0) },
    {
      title: "Actions",
      render: (_, record) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Button icon={<EditOutlined />} onClick={() => {
            setActiveScreening({ ...record, screeningDate: moment(record.screeningDate).format("YYYY-MM-DD") });
            setScreeningView("edit");
          }} />
          <Button danger icon={<DeleteOutlined />} onClick={() => handleScreeningDelete(record._id)} />
        </div>
      ),
    },
  ];

  return (
    <>
      <h1>Vendor Dashboard</h1>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <Button type="primary" onClick={() => { setVenueFormMode("add"); setActiveVenue(null); setVenueModalOpen(true); }}>
          Register Venue
        </Button>
      </div>

      <Table dataSource={venues} columns={venueColumns} scroll={{ x: true }} />

      {/* Venue Form Modal */}
      <Modal centered title={venueFormMode === "add" ? "Register Venue" : "Edit Venue"} open={venueModalOpen} onCancel={() => { setVenueModalOpen(false); setActiveVenue(null); }} footer={null} width={600}>
        <Form layout="vertical" initialValues={activeVenue} onFinish={handleVenueSubmit} key={activeVenue?._id || "new-venue"}>
          <Form.Item label="Venue Name" name="venueName" rules={[{ required: true }]}>
            <Input placeholder="Enter venue name" />
          </Form.Item>
          <Form.Item label="Location" name="location" rules={[{ required: true }]}>
            <TextArea rows={2} placeholder="Full address" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Email" name="contactEmail" rules={[{ required: true }]}>
                <Input type="email" placeholder="venue@email.com" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Phone" name="contactNumber" rules={[{ required: true }]}>
                <Input placeholder="Phone number" />
              </Form.Item>
            </Col>
          </Row>
          <Button type="primary" block htmlType="submit" size="large">Submit</Button>
        </Form>
      </Modal>

      {/* Delete Venue Modal */}
      <Modal centered title="Delete Venue" open={deleteModalOpen} onCancel={() => { setDeleteModalOpen(false); setActiveVenue(null); }} onOk={handleVenueDelete} okText="Delete" okButtonProps={{ danger: true }}>
        <p>This will permanently remove the venue and all its screenings. Continue?</p>
      </Modal>

      {/* Screening Management Modal */}
      <Modal centered title={activeVenue?.venueName || "Screenings"} open={screeningModalOpen} onCancel={() => { setScreeningModalOpen(false); setScreeningView("list"); }} footer={null} width={1100}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
          <h3>{screeningView === "list" ? "All Screenings" : screeningView === "add" ? "Add Screening" : "Edit Screening"}</h3>
          {screeningView === "list" && <Button type="primary" onClick={() => setScreeningView("add")}>Add Screening</Button>}
        </div>

        {screeningView === "list" && <Table dataSource={screenings} columns={screeningColumns} rowKey="_id" />}

        {(screeningView === "add" || screeningView === "edit") && (
          <Form layout="vertical" initialValues={screeningView === "edit" ? activeScreening : null} onFinish={handleScreeningSubmit} key={activeScreening?._id || "new-screening"}>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Label" name="label" rules={[{ required: true }]}>
                  <Input placeholder="e.g. Morning Show" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Date" name="screeningDate" rules={[{ required: true }]}>
                  <Input type="date" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Time" name="startTime" rules={[{ required: true }]}>
                  <Input type="time" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Film" name="film" rules={[{ required: true }]}>
                  <Select placeholder="Select film" options={films.map((f) => ({ value: f._id, label: f.name }))} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Price per Seat" name="pricePerSeat" rules={[{ required: true }]}>
                  <Input type="number" placeholder="₹" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="Total Seats" name="capacity" rules={[{ required: true }]}>
                  <Input type="number" />
                </Form.Item>
              </Col>
            </Row>
            <div style={{ display: "flex", gap: 10 }}>
              <Button block onClick={() => setScreeningView("list")} icon={<ArrowLeftOutlined />}>Back</Button>
              <Button block type="primary" htmlType="submit">{screeningView === "add" ? "Add" : "Update"}</Button>
            </div>
          </Form>
        )}
      </Modal>
    </>
  );
}

export default VendorPanel;
