import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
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

const FarmerEdit = ({ props, handleUpdate, cluster, cropTypeList, livePage }) => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [varietyFlag, setVarietyFlag] = useState(false);
  const [farmer, setFarmer] = useState({
    farmerId: props.farmerId,
    alias: props.alias,
    firstName: props.firstName,
    lastName: props.lastName,
    ownerType: props.ownerType,
    address: props.address,
    contact: props.contact,
    farmingSeason: props.farmingSeason,
    clusterId: props.clusterId,
    _clusterId: props._clusterId,
    cropType: props.cropType,
    cropSubType: props.cropSubType,
  });
  const [varietyList, setVarietyList] = useState([]);
  const [errorFarmerId, setErrorFarmerId] = useState(false)
  const [modal, setModal] = useState(false);
  const [nestedModal, setNestedModal] = useState(false);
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
    fetch(`${BaseAPI}/api/farmer/${props._id}`, {
      method: "GET",
      headers: authHeader()
    }).then((farmer) => {
      farmer.json().then((data) => {
        setFarmer(data);
      });
    });
  }

  //function for handling croptype and varieties
  const handleCropType = (selected) => {
    fetch(`${BaseAPI}/api/varieties/${selected}`, {
      method: "GET",
      headers: authHeader()
    }).then((data) => {
      data.json().then((dataValue) => {
        setVarietyList(dataValue)
        setVarietyFlag(true)

      });
    });
  };


  //function for handle change through spread operator
  const handleChange = (e) => {
    var key = e.target.name;
    var value = e.target.value;
    if (key === "farmerId") {
      if (value.length > 9) {
        value = value.slice(0, 9); 
      }
      setErrorFarmerId(value.length !== 9); 
    }
    setFarmer((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };

  const handleClusterChange = (e) => {
    const selectedOption = cluster.find(item => item._id === e.target.value);
    const updatedFarmer = {
      ...farmer,
      _clusterId: e.target.value,
      clusterId: selectedOption ? selectedOption.clusterCode : "",
      farmerId: selectedOption ? selectedOption.clusterCode + farmer.farmerId.slice(selectedOption.clusterCode.length) : farmer.farmerId,
    };
    setFarmer(updatedFarmer);
  };
  

  //function for Update API for farmer
  const UpdateFarmer = (e) => {
    e.preventDefault();

    if (farmer.farmerId.toString().length == 0) {
        setErrorFarmerId(true);
    }
    else {
        fetch(`${BaseAPI}/api/farmer/${props._id}`, {
                method: "PUT",
                headers: authHeader(),
                body: JSON.stringify(farmer),
            }).then((res) => {
            if (res.status === 200) {
                Swal.fire({
                    title: "Success",
                    text: "Updated Successfully",
                    icon: "success",
                    confirmButtonText: "OK",
           }).then(() => {
            // window.location.reload();
            toggle();
            handleUpdate(cluster, livePage);
          });
        }
      })
      // handleUpdate();
      // toggle();
    }
};

  return (
    <>
      <Col xs="12">
        {/* <Link
          className="sidebar-text "
          onClick={() => {
            toggle();
            FarmerEdit();
          }}
        >
          {" "}
          Edit
        </Link> */}
        <FontAwesomeIcon
          icon={faPencilAlt}
          className="sidebar-textt"
          onClick={() => {
            toggle();
            FarmerEdit();
          }}
        />
        <Row>
          <Modal
            size="xl"
            isOpen={modal}
            toggle={toggle}
            unmountOnClose={unmountOnClose}
            className="text-center"
          >
            <ModalHeader className="p-2 mt-3" toggle={toggle} >
              <Row className="align-items-center">
                <Col xs={8} className="text-start d-flex">
                  <span className="d-inline-block farmer-name">
                    {farmer.firstName} {farmer.lastName}
                  </span>
                </Col>
                <Col
                  xs={4}
                  className="d-flex justify-content-end align-items-center updatebtn"
                >
                  <div className="d-flex">
                    <Button className="btn btn-success me-2" onClick={UpdateFarmer}>
                      Update
                    </Button>
                    <Button className="btn btn-danger" onClick={toggle} >
                      Cancel
                    </Button>
                  </div>
                </Col>
                &nbsp;
              </Row>
            </ModalHeader>
            <ModalBody className="text-center mt-0">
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
                                  Farmer Id
                                </Label>
                                <Col md="6">
                                  <Input
                                    type="text"
                                    name="farmerId"
                                    readOnly
                                    value={farmer.farmerId}
                                    onChange={handleChange}
                                  />
                                  {/* <div className="my-2">
                                    {errorFarmerId === true ? (
                                      <span style={{ color: "red" }}>
                                        Please enter valid farmer id.
                                      </span>
                                    ) : (
                                      ""
                                    )}
                                  </div> */}
                                  <div className="my-2">
                                    {errorFarmerId ? (
                                      <span style={{ color: "red" }}>
                                        Please enter a valid 9-character farmer id.
                                      </span>
                                    ) : (
                                      ""
                                    )}
                                  </div>
                                </Col>
                              </FormGroup>

                              <FormGroup className="row">
                                <Label
                                  className="form-control-label"
                                  htmlFor="example-text-input"
                                  md="4"
                                >
                                  First Name
                                </Label>
                                <Col md="6">
                                  <Input

                                    type="text"
                                    name="firstName"
                                    value={farmer.firstName}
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
                                  Last Name
                                </Label>
                                <Col md="6">
                                  <Input
                                    type="text"
                                    name="lastName"
                                    value={farmer.lastName}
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
                                  Alias
                                </Label>
                                <Col md="6">
                                  <Input
                                    type="text"
                                    name="alias"
                                    value={farmer.alias}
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
                                  Contact Detail
                                </Label>
                                <Col md="6">
                                  <Input
                                    placeholder="Contact Number"
                                    name="contact"
                                    value={farmer.contact}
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
                                  Address
                                </Label>
                                <Col md="6">
                                  <Input

                                    type="textarea"
                                    name="address"
                                    value={farmer.address}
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
                                  Cluster Id
                                </Label>
                                <Col md="6">
                                  <Input
                                    type="select"
                                    defaultValue={farmer._clusterId}
                                    name="clusterId"
                                    onChange={handleClusterChange}
                                    disabled
                                  >
                                    {cluster && cluster.map((List, index) => {
                                        return (
                                          <option key={index} value={List._id} selected={farmer._clusterId === List._id}>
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
                                  Farming Season
                                </Label>
                                <Col md="6">
                                  <Input

                                    type="select"
                                    value={farmer.farmingSeason}
                                    name="farmingSeason"
                                    onChange={handleChange}
                                  >
                                    <option selected>Select Farmer Season</option>
                                    {/* <option>Summer</option>
                                    <option>Winter</option>
                                    <option>Rainy</option>
                                    <option>Autumn</option> */}
                                      <option>Rabbi</option>
                                      <option>Kharip</option>
                                      <option>Zaid</option>
                                  </Input>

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

                                    type="select"
                                    value={farmer.cropType}
                                    name="cropType"
                                    onChange={(e) => {
                                      handleCropType(e.target.value)
                                      handleChange(e)
                                    }}
                                  >
                                    <option selected>Select Crop Type</option>
                                    {cropTypeList.map((cropLists, index) => {
                                      return (
                                        <option key={cropLists.id} value={cropLists._id}>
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
                                  Variety
                                </Label>
                                <Col md="6">
                                  <Input

                                    type="select"
                                    value={farmer.cropSubType}
                                    name="cropSubType"
                                    onChange={handleChange}
                                  >
                                    {varietyFlag === true ? <option>Select Variety</option> : <option selected>{farmer.cropSubType}</option>}
                                    {varietyList.map((variety, index) => {
                                      return (
                                        <option key={index} value={variety.id}>
                                          {variety.name}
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
                                  Owner Type
                                </Label>
                                <Col md="6">
                                  <Input

                                    type="select"
                                    name="ownerType"
                                    value={farmer.ownerType}
                                    onChange={handleChange}
                                  >
                                    <option selected>Select Owner Type</option>
                                    <option>Lease</option>
                                    <option>Owner</option>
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
              {/* <Modal
                isOpen={nestedModal}
                toggle={toggleNested}
                onClosed={closeAll ? toggle : undefined}
              >
                <ModalHeader toggle={toggle}>Do you want to exit</ModalHeader>
                <ModalBody className="text-center">
                  {" "}  &nbsp; &nbsp; &nbsp;
                  <Button color="danger" onClick={toggleAll}>
                    Yes
                  </Button>{" "}
                  &nbsp; &nbsp;
                  <Button color="success" onClick={toggleNested}>
                    No
                  </Button>{" "}
                </ModalBody>
              </Modal> */}
            </ModalBody>
          </Modal>
        </Row>
      </Col >
    </>
  );
};


export default FarmerEdit;