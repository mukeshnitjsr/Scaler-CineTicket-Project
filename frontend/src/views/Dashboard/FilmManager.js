import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { Table, Button, Modal, Form, Input, Select, Row, Col, message } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import moment from "moment";

import { fetchAllFilms, createFilm, modifyFilm, removeFilm } from "../../services/filmService";
import { startLoading, stopLoading } from "../../store/uiSlice";

const { TextArea } = Input;

function FilmManager() {
  const [films, setFilms] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [activeFilm, setActiveFilm] = useState(null);
  const [mode, setMode] = useState("add");
  const dispatch = useDispatch();

  const loadFilms = async () => {
    dispatch(startLoading());
    const response = await fetchAllFilms();
    if (response.success) {
      setFilms(response.data.map((f) => ({ ...f, key: f._id })));
    }
    dispatch(stopLoading());
  };

  useEffect(() => { loadFilms(); }, []);

  const handleFormSubmit = async (values) => {
    try {
      dispatch(startLoading());
      const response = mode === "add"
        ? await createFilm(values)
        : await modifyFilm({ ...values, filmId: activeFilm._id });

      if (response.success) {
        message.success(response.message);
        loadFilms();
        setModalVisible(false);
      } else {
        message.error(response.message);
      }
      setActiveFilm(null);
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      dispatch(startLoading());
      const response = await removeFilm({ filmId: activeFilm._id });
      if (response.success) {
        message.success(response.message);
        loadFilms();
      } else {
        message.error(response.message);
      }
      setActiveFilm(null);
      setDeleteModalVisible(false);
      dispatch(stopLoading());
    } catch (err) {
      dispatch(stopLoading());
      message.error(err.message);
    }
  };

  const columns = [
    {
      title: "Poster",
      dataIndex: "coverImage",
      render: (url) => <img width={60} height={90} style={{ objectFit: "cover", borderRadius: 4 }} src={url} alt="" />,
    },
    { title: "Name", dataIndex: "name" },
    { title: "Synopsis", dataIndex: "synopsis", ellipsis: true },
    { title: "Runtime", dataIndex: "runtime", render: (v) => `${v} min` },
    { title: "Category", dataIndex: "category" },
    { title: "Language", dataIndex: "language" },
    { title: "Launch Date", dataIndex: "launchDate", render: (v) => moment(v).format("DD MMM YYYY") },
    {
      title: "Actions",
      render: (_, record) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Button icon={<EditOutlined />} onClick={() => { setActiveFilm({ ...record, launchDate: moment(record.launchDate).format("YYYY-MM-DD") }); setMode("edit"); setModalVisible(true); }} />
          <Button danger icon={<DeleteOutlined />} onClick={() => { setActiveFilm(record); setDeleteModalVisible(true); }} />
        </div>
      ),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <Button type="primary" onClick={() => { setMode("add"); setActiveFilm(null); setModalVisible(true); }}>
          Add Film
        </Button>
      </div>

      <Table dataSource={films} columns={columns} scroll={{ x: true }} />

      <Modal
        centered
        title={mode === "add" ? "Add New Film" : "Edit Film"}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setActiveFilm(null); }}
        footer={null}
        width={700}
      >
        <Form layout="vertical" initialValues={activeFilm} onFinish={handleFormSubmit} key={activeFilm?._id || "new"}>
          <Form.Item label="Film Name" name="name" rules={[{ required: true, message: "Required" }]}>
            <Input placeholder="Enter film name" />
          </Form.Item>
          <Form.Item label="Synopsis" name="synopsis" rules={[{ required: true, message: "Required" }]}>
            <TextArea rows={3} placeholder="Brief description" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Runtime (min)" name="runtime" rules={[{ required: true, message: "Required" }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Language" name="language" rules={[{ required: true, message: "Required" }]}>
                <Select placeholder="Select" options={[
                  { value: "English", label: "English" },
                  { value: "Hindi", label: "Hindi" },
                  { value: "Telugu", label: "Telugu" },
                  { value: "Tamil", label: "Tamil" },
                  { value: "Kannada", label: "Kannada" },
                ]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Launch Date" name="launchDate" rules={[{ required: true, message: "Required" }]}>
                <Input type="date" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Category" name="category" rules={[{ required: true, message: "Required" }]}>
                <Select placeholder="Select" options={[
                  { value: "Action", label: "Action" },
                  { value: "Comedy", label: "Comedy" },
                  { value: "Drama", label: "Drama" },
                  { value: "Horror", label: "Horror" },
                  { value: "Thriller", label: "Thriller" },
                  { value: "Animation", label: "Animation" },
                  { value: "Romance", label: "Romance" },
                ]} />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item label="Cover Image URL" name="coverImage" rules={[{ required: true, message: "Required" }]}>
                <Input placeholder="https://..." />
              </Form.Item>
            </Col>
          </Row>
          <Button type="primary" block htmlType="submit" size="large">
            {mode === "add" ? "Add Film" : "Save Changes"}
          </Button>
        </Form>
      </Modal>

      <Modal
        centered
        title="Confirm Deletion"
        open={deleteModalVisible}
        onCancel={() => { setDeleteModalVisible(false); setActiveFilm(null); }}
        onOk={handleDelete}
        okText="Delete"
        okButtonProps={{ danger: true }}
      >
        <p>Are you sure you want to permanently delete this film?</p>
      </Modal>
    </>
  );
}

export default FilmManager;
