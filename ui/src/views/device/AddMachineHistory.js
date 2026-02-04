import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Form,
  FormGroup,
  Input,
  Label,
  Row,
  Container,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import authHeader from "../../services/auth-header";
import Swal from "sweetalert2";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { parse, format } from 'date-fns';
import moment from 'moment';

const AddMachineHistory = ({ props, handleUpdate }) => {
  let history = useNavigate();

  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [nestedModal, setNestedModal] = useState(false);
  const [cropTypeList, setCropTypeList] = useState([]);
  const [clusterList, setClusterList] = useState([]);

  const [tmpStartStop, setTmpStartStop] = useState({
    startTime: "",
    stopTime: "",
  });

  const [machineHistory, setMachineHistory] = useState({
    _id: '',
    machineId: '',
    clusterId: '',
    _clusterId: '',
    attachmentId: '',
    driverId: '',
    farmerId: '',
    cropTypeId:'',
    cropTypeVal:'',
    scheduleDate: '',
    startTime: '',
    stopTime: '',
    plotId:''
  });

  const [errorContact, setErrorContact] = useState(false)
  const [modal, setModal] = useState(false);
  const [closeAll, setCloseAll] = useState(false);
  const [unmountOnClose, setUnmountOnClose] = useState(true);


  //function for handling modal/nestedModal toggle
  const toggle = () => setModal(!modal);
  const toggleNested = () => {
    setNestedModal(!nestedModal);
    setCloseAll(false);
  };

  const toggleAll = () => {
    setNestedModal(!nestedModal);
    setCloseAll(true);
  };


  //function for getting farmer by objectID
  const FarmerEdit = () => {
    fetch(`${BaseAPI}/api/farm-machine/${props._id}`, {
      method: "GET",
      headers: authHeader()
    }).then((farmer) => {
      farmer.json().then((data) => {
        console.log(data);
        setMachineHistory(data);
      });
    });
  }

  //hooks call for croptype dropdown
  useEffect(() => {
    fetch(`${BaseAPI}/api/croptype`, {
      method: "GET",
      headers: authHeader(),
    }).then((cropLists) => {
      cropLists.json().then((data) => {
        setCropTypeList(data);
      });
    });
  }, []);


  const handleTmpChange = (e) => {
    setTmpStartStop((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  }
  //function for handle change through spread operator
  const handleChange = (e) => {
    console.log(e.target.name);
    var key = e.target.name;
    var value = e.target.value;
    if (key == 'startTime' || key == 'stopTime'){
      value = machineHistory.scheduleDate + "T" + value
    }
    setMachineHistory((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };

  const handleDateChange = (newDate) => {
    const date =  moment(newDate).format("YYYY-MM-DD");
  
    const event = { target: { name: "scheduleDate", value: date } };
    handleChange(event);
  };

  const handleCropTypeChange = (e) => {
    handleChange(e);
    let selectedCropType =  cropTypeList.find((cropType) => cropType._id === e.target.value)
    setMachineHistory((prevState) => ({
      ...prevState,
      ['cropTypeVal']: selectedCropType.name,
    }));
  };

  const handleClusterChange = (e) => {
    handleChange(e);
    let selectedClusterType = clusterList.find((cluster) => cluster._id === e.target.value);
    setMachineHistory((prevState) => ({
      ...prevState,
      clusterId: selectedClusterType.clusterCode,
      _clusterId: selectedClusterType._id,
    }));
  };

  const updateFormKeyValue = (key, value) => {
    if (key == 'startTime' || key == 'endTime')
      value = machineHistory.scheduleDate + "T" + value

    setMachineHistory((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };

  //function for Update API for farmer
  const initMachineHistory = async (e) => {

    if (machineHistory.farmerId.toString().length == 0) {
      setErrorContact(true);
    }
    else {
 
      console.log(machineHistory.scheduleDate + "T" + machineHistory.stopTime);
      setMachineHistory({ startTime: machineHistory.scheduleDate + "T" + machineHistory.startTime });

      console.log(machineHistory);
      fetch(`${BaseAPI}/api/farm-machine/init`, {
        method: "POST",
        headers: authHeader(),
        body: JSON.stringify(machineHistory),
      }).then((res) => {
        if (res.status === 200) {
          Swal.fire({
            title: "Success",
            text: "Updated Successfully",
            icon: "success",
            confirmButtonText: "OK",
          });
        }
      })
      history(`/device-management`);
    }
  };

  //hooks call for handling cluster dropdown
  useEffect(() => {
    fetch(`${BaseAPI}/api/cluster`, {
      method: "GET",
      headers: authHeader(),
    })
      .then((cluster) => cluster.json())
      .then((data) => {
        setClusterList(data);
      })
      .catch((error) => {
        console.error("Error fetching cluster data:", error);
      });
  }, []);

  return (
    <>
      <Row>
        <Col lg="12">
          <Container fluid lg="12">
            <Col lg="12">
              <Row>
                {/* Sidebar */}
                <Col className="start-end  bg-white" lg="2">
                  <Sidebar />
                </Col>

                {/* Header */}
                <Col className="end-start" lg="10">
                  <Header />
                <Col>
                  <Col>
                    <Row>
                      <Col lg="12">
                      <Form onSubmit={initMachineHistory}>
                          <Card className="rounded-0 p-4">
                            <Row>
                                <Col md="10">
                                  <h4>
                                    <b>Add Machine History </b>
                                  </h4>
                                </Col>
                                <Col md="2" className="float-end">
                                  <Button color="success" type="submit">
                                    Add
                                  </Button> &nbsp;&nbsp;                                
                                  <Button color="danger" onClick={toggle}>
                                    Cancel
                                  </Button>
                                
                                  <Modal
                                    isOpen={modal}
                                    toggle={toggle}
                                    unmountOnClose={unmountOnClose}
                                    className="text-center"
                                  >
                                    <ModalHeader toggle={toggle}>
                                      Do you want to exit
                                    </ModalHeader>
                                    <ModalBody className="text-center">
                                      <Link to={"/device-management"}>
                                        <Button color="danger">Yes</Button>
                                      </Link>
                                      &nbsp; &nbsp;
                                      <Button color="success" onClick={toggle}>
                                        No
                                      </Button>
                                    </ModalBody>
                                  </Modal>
                                </Col>
                              </Row>
                            <br></br>
                            <Row>
                              <div className="col-sm">
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Machine Id
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Machine Id"
                                      name="machineId"
                                      value={machineHistory.machineId}
                                      onChange={handleChange}
                                      required
                                    />
                                  </Col>
                                </FormGroup>
                                  <FormGroup className="row">
                                    <Label className="form-control-label" htmlFor="example-text-input" md="4">
                                      Cluster-Id
                                    </Label>
                                    <Col md="6">
                                      <Input
                                        id="example-text-input"
                                        type="select"
                                        name="_clusterId"
                                        value={machineHistory._clusterId}
                                        onChange={handleClusterChange}
                                      >
                                        <option selected value="">
                                          Select ClusterId
                                        </option>
                                        {clusterList.map((List, index) => (
                                          <option key={index} value={List._id}>
                                            {List.clusterCode}
                                          </option>
                                        ))}
                                      </Input>
                                    </Col>
                                  </FormGroup>
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Farmer Id
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      placeholder="Farmer Id"
                                      type="text"
                                      name="farmerId"
                                      required
                                      value={machineHistory.farmerId}
                                      onChange={handleChange}
                                    />
                                  </Col>
                                </FormGroup>

                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Crop Type
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="select"
                                      name="cropTypeId"
                                      required
                                      onChange={handleCropTypeChange}
                                    >
                                      <option selected value="">
                                        Select Crop Type
                                      </option>
                                      {cropTypeList.map((cropLists, index) => {
                                        return (
                                          <option
                                            key={index}
                                            value={cropLists._id}
                                          >
                                            {cropLists.name}
                                          </option>
                                        );
                                      })}
                                    </Input>
                                  </Col>
                                </FormGroup>
                                
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Attachment-Id
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Attachment Id"
                                      name="attachmentId"
                                      required
                                      value={machineHistory.attachmentId}
                                      onChange={handleChange}
                                    />
                                  </Col>
                                </FormGroup>
                                <br />
                              </div>
                              <div className="col-sm">
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Driver Id
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      required
                                      placeholder="Driver Id"
                                      value={machineHistory.driverId}
                                      name="driverId"
                                      onChange={handleChange}
                                    >
                                    </Input>
                                  </Col>
                                </FormGroup>
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Schedule Date
                                  </Label>
                                  <Col md="6">
                                    {/* eslint-disable-next-line */}
                                      <ReactDatePicker
                                        id="example-text-input"
                                        placeholderText="yyyy-mm-dd"
                                        selected={machineHistory.scheduleDate ? new Date(machineHistory.scheduleDate) : null}
                                        onChange={(date) => handleDateChange(date)}
                                        dateFormat="yyyy-MM-dd"
                                        autoComplete="off"
                                      />
                                    </Col>
                                  </FormGroup>

                                  <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Start Time
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="HH:MM:SS"
                                      required
                                      value={tmpStartStop.startTime}
                                      name="startTime"
                                      onChange={(e) => {
                                        handleChange(e);
                                        handleTmpChange(e)
                                      }}
                                    >
                                    </Input>
                                  </Col>
                                </FormGroup>

                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Stop Time
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="HH:MM:SS"
                                      required
                                      value={tmpStartStop.stopTime}
                                      name="stopTime"
                                      onChange={(e) => {
                                        handleChange(e);
                                        handleTmpChange(e)
                                      }}
                                    >
                                    </Input>
                                  </Col>
                                </FormGroup>
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                   PlotId
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Plot Id"
                                      name="plotId"
                                     value={machineHistory.plotId}
                                     onChange={handleChange}
                                    >
                                    </Input>
                                  </Col>
                                </FormGroup>
                              </div>
                            </Row>
                          </Card>
                        </Form>
                      </Col>
                    </Row>
                  </Col>
                </Col>
                </Col>
              </Row>
            </Col>
          </Container>
        </Col>
      </Row>
    </>
  );
};

export default AddMachineHistory;


