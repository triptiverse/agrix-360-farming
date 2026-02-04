
import React, { useState, useEffect } from "react";
import { Link} from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Form,
  FormGroup,
  Input,
  Label,
  Row,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import authHeader from "../../services/auth-header";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencilAlt, faTrash } from "@fortawesome/free-solid-svg-icons";
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';

const EditMachineHistory = ({props, cluster, handleUpdate, cropTypeList, livePage}) => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [nestedModal, setNestedModal] = useState(false);

  const [tmpStartStop, setTmpStartStop] = useState({
    startTime: (props.startTime != "" && props.startTime.indexOf("T") > 0 ? props.startTime.split("T")[1].substring(0, 8) : ""),
    stopTime: (props.stopTime != "" && props.stopTime.indexOf("T") > 0 ? props.stopTime.split("T")[1].substring(0, 8) : ""),
  });

  const [machineHistory, setMachineHistory] = useState({
    _id: props._id,
    machineId: props.machineId,
    clusterId: props.clusterId,
    _clusterId: props._clusterId || "",
    attachmentId: props.attachmentId,
    driverId: props.driverId,
    farmerId:props.farmerId,
    plotId:props.plotId,
    scheduleDate: props.scheduleDate,
    cropTypeId : props.cropTypeId,
    cropTypeVal: props.cropTypeVal,
    // startTime:props.startTime,
    // stopTime: props.stopTime,
    startTime: props.startTime,
    stopTime: props.stopTime 
  });
  
  const [errorContact, setErrorContact] = useState(false)
  const [modal, setModal] = useState(false);
  const [closeAll, setCloseAll] = useState(false);
  const [unmountOnClose, setUnmountOnClose] = useState(true);

  
  //function for handling modal/nestedModal toggle
  const toggle = () =>{
     setModal(!modal);
     if(!modal){

     }
  }
  const toggleNested = () => {
    setNestedModal(!nestedModal);
    setCloseAll(false);
  };

  const toggleAll = () => {
    setNestedModal(!nestedModal);
    setCloseAll(true);
  };


//function for getting farmer by objectID
const FarmerEdit =() => {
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
    if(key == 'startTime' || key == 'stopTime') 
      value = machineHistory.scheduleDate+"T"+value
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
    console.log(e.target.name);
    handleChange(e);
    console.log(e.target.value)
    let selectedCropType =  cropTypeList.find((cropType) => cropType._id === e.target.value)
    console.log(selectedCropType);
    setMachineHistory((prevState) => ({
      ...prevState,
      ['cropTypeVal']: selectedCropType.name,
    }));
  };

  const handleClusterChange = (e) => {
    const selectedOption = cluster.find(item => item._id === e.target.value);
    const updatedCluster = {
      ...machineHistory,
      _clusterId: e.target.value,
      clusterId: selectedOption ? selectedOption.clusterCode : ""
    };
    setMachineHistory(updatedCluster);
  }

  // const findDefaultClusterId = (machineId) => {
  //   const normalizedMachineId = machineId.toLowerCase();
  //   const matchedCluster = cluster.find(cluster => normalizedMachineId.includes(cluster.clusterCode.toLowerCase()));
  //   return matchedCluster ? matchedCluster._id : '';
  // }
  
  // useEffect(() => {
  //   setMachineHistory(prevState => ({
  //     ...prevState,
  //     _clusterId: findDefaultClusterId(prevState.machineId)
  //   }));
  // }, []);
  
  const findDefaultClusterId = (clusterId) => {
    const normalizedClusterId = clusterId.toLowerCase();
    const matchedCluster = cluster.find(cluster => normalizedClusterId.includes(cluster.clusterCode.toLowerCase()));
    return matchedCluster ? matchedCluster._id : '';
  }
  
  useEffect(() => {
    setMachineHistory(prevState => ({
      ...prevState,
      _clusterId: findDefaultClusterId(prevState.clusterId)
    }));
  }, []);
  
  const updateFormKeyValue = (key, value) => {
    if(key == 'startTime' || key == 'endTime') 
      value = machineHistory.scheduleDate+"T"+value
    
    setMachineHistory((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };


  
  //function for Update API for farmer
  const UpdateMachineHistory = async (e) => {    
    if (machineHistory.farmerId.toString().length == 0) {
      setErrorContact(true);
    }
   else{
    console.log(machineHistory.scheduleDate+"T"+machineHistory.stopTime);
    setMachineHistory({ startTime: machineHistory.scheduleDate+"T"+machineHistory.startTime });

    //await updateFormKeyValue('startTime',machineHistory.scheduleDate+"T"+machineHistory.startTime);
    //await updateFormKeyValue('stopTime',machineHistory.scheduleDate+"T"+machineHistory.stopTime);

    console.log(machineHistory);
    fetch(`${BaseAPI}/api/farm-machine`, {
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
        });}
    })
    handleUpdate(livePage);
    toggle();
  }
  };


  return (
    <>
      <Col xs="12">
        {/* <Link
          className="sidebar-text "
          onClick={() => {
            toggle();
            //FarmerEdit();
            
          }}
        >
          {" "}
          Edit
        </Link> */}
        <FontAwesomeIcon icon={faPencilAlt} className="sidebar-text" onClick={toggle} />
        <Row>
          <Modal
            size="xl"
            isOpen={modal}
            toggle={toggle}
            unmountOnClose={unmountOnClose}
            className="text-center"
          >
            <ModalHeader className="p-2 mt-3" toggle={toggle}>
            <Row className="align-items-center">
              <Col xs={8} className="text-start d-flex">
                 <span className="d-inline-block farmer-name">
              {machineHistory.machineId} (Driver : {machineHistory.driverId}) 
              </span>
              </Col>
                <Col
                  xs={4}
                  className="d-flex justify-content-end align-items-center updatebtn"
                >
                   <div className="d-flex">
                    <Button color="success me-2" onClick={UpdateMachineHistory}>Update</Button>
                    <Button color="danger" onClick={toggleNested}>Cancel</Button>
                    </div>
                </Col>
                &nbsp;
              </Row>
            </ModalHeader>
            <ModalBody className="text-center">
              <Col>
                <Col>
                  <Row>
                    <Col lg="12">
                      <Form>
                        <Card className="rounded-0 p-4">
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
                                name="machineId"
                                value={machineHistory.machineId.trim()}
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
                                  Cluster Id
                                </Label>
                                <Col md="6">
                                  <Input
                                    type="select"
                                    defaultValue={machineHistory._clusterId}
                                    name="clusterId"
                                    onChange={handleClusterChange}
                                  >
                                    <option value="">Select Cluster Id</option>
                                    {cluster.map((List, index) => {
                                      return (
                                        <option key={index} value={List._id} selected>
                                          {List.clusterCode}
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
                            Farmer Id
                          </Label>
                          <Col md="6">
                            <Input
                              placeholder="Farmer Id"
                              id="example-text-input"
                              type="text"
                              name="farmerId"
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
                            Plot Id
                          </Label>
                          <Col md="6">
                            <Input
                              placeholder="Plot Id"
                              id="example-text-input"
                              type="text"
                              name="plotId"
                              value={machineHistory.plotId}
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
                                    defaultValue={machineHistory.cropTypeId}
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
                                name="attachmentId"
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
                                value={machineHistory.driverId}
                                name="driverId"
                                onChange={handleChange}
                              >                                
                              </Input>
                            </Col>
                          </FormGroup>
                          {/* <FormGroup className="row">
                            <Label
                              className="form-control-label"
                              htmlFor="example-text-input"
                              md="4"
                            >
                              Schedule Date
                            </Label>
                            <Col md="6">
                              <Input
                                id="example-text-input"
                                type="text"
                                value={machineHistory.scheduleDate}
                                name="scheduleDate"
                                onChange={handleChange}
                              >
                              </Input>

                            </Col>
                          </FormGroup> */}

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
                        </div>
                      </Row>
                        </Card>
                      </Form>
                    </Col>
                  </Row>
                </Col>
              </Col>
              <Modal
                isOpen={nestedModal}
                toggle={toggleNested}
                onClosed={closeAll ? toggle : undefined}
              >
                <ModalHeader toggle={toggle}>Do you want to exit</ModalHeader>
                <ModalBody className="text-center">
                  {" "}  &nbsp; &nbsp; &nbsp;
                  <Button color="danger" onClick={toggleAll}>Yes</Button> &nbsp; &nbsp;
                  <Button color="success" onClick={toggleNested}>No</Button>{" "}
                </ModalBody>
              </Modal>
            </ModalBody>
          </Modal>
        </Row>
      </Col >
    </>
  );
};
 

export default EditMachineHistory;


