import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
  ModalFooter,
} from "reactstrap";
import Swal from "sweetalert2";
import authHeader from "../../services/auth-header";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencilAlt, faTrash } from "@fortawesome/free-solid-svg-icons";

const ClusterEdit = ({ props, handleUpdate, livePage }) => {
  const navigate=useNavigate();
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  // const [currentPage, setCurrentPage] = useState(1);
  const [cluster, setCluster] = useState({
    _id:"",
    clusterCode: "",
    clusterName: "",
    clusterManager: "",
    clusterManagerId:"",
    village: "",
    district: "",
    state: "",
    latitude: "",
    longitude: "",
    officeAddress: "",
    contactDetail: "",
    customerState: "",
    hrBasicDetails: "",
    leadDetails: "",
    upiId: ""
  });
  const [stateList, setStateList] = useState([]);
  const [clusterManagerList, setClusterManagerList] = useState([]);
  const [isClusterManagerListFetched, setIsClusterManagerListFetched] = useState(false);
  const [districtFlag, setDistrictFlag] = useState(false);
  const [filteredDistricts, setFilteredDistricts] = useState([]);
  const [errorLatitude, setErrorLatitude] = useState(false);
  const [errorLongitude, setErrorLongitude] = useState(false);
  const [modal, setModal] = useState(false);
  const [unmountOnClose, setUnmountOnClose] = useState(true);

  const toggle = () => {
    setModal(!modal);
    if (!modal) {
      ClusterEdit();
      fetchStateList();
    }
  };

  useEffect(() => {
    if (cluster._id) {
      fetchClusterManagerList(cluster._id);
    }
  }, [cluster._id]);

  const handleStateChange = (selectedState) => {
    fetch(`${BaseAPI}/api/district/${selectedState}`, {
      method: "GET",
      headers: authHeader(),
    })
      .then((response) => response.json())
      .then((data) => {
        setFilteredDistricts(data);
        setDistrictFlag(true);
      })
      .catch((error) => {
        console.error("Error fetching districts:", error);
      });
  };

  const ClusterEdit = () => {
    fetch(`${BaseAPI}/api/cluster/${props._id}`, {
      method: "GET",
      headers: authHeader(),
    }).then((cluster) => {
      cluster.json().then((data) => {
        setCluster(data);
      });
    });
  };

  const fetchClusterManagerList = () => {
    fetch(`${BaseAPI}/api/clusterManager/`, {
      method: "GET",
      headers: authHeader(),
    })
      .then((response) => response.json())
      .then((data) => {
        const filteredData = data.filter(clusterManager => clusterManager.clusterId === cluster._id);
        setClusterManagerList(filteredData);
        setIsClusterManagerListFetched(true);
        const firstClusterManager = filteredData[0];
        if (firstClusterManager) {
          setCluster(prevState => ({
            ...prevState,
            clusterManagerId: firstClusterManager._id,
            clusterManager: `${firstClusterManager.firstName} ${firstClusterManager.lastName}`,
            contactDetail: firstClusterManager.mobileNumber,
          }));
        }
      });
  };

  const fetchStateList = () => {
    fetch(`${BaseAPI}/api/state`, {
      method: "GET",
      headers: authHeader(),
    }).then((stateList) => {
      stateList.json().then((data) => {
        setStateList(data);
      });
    });
  };

  const handleChange = (e) => {
    const key = e.target.name;
    const value = e.target.value;

    if (key === "clusterManagerId") {
      const selectedClusterManager = clusterManagerList.find(
        (manager) => manager._id === value
      );
      if (selectedClusterManager) {
        setCluster((prevState) => ({
          ...prevState,
          clusterManager: `${selectedClusterManager.firstName} ${selectedClusterManager.lastName}`,
          clusterManagerId: value,
          contactDetail: selectedClusterManager.mobileNumber,
        }));
      }
    } else {
      setCluster((prevState) => ({
        ...prevState,
        [key]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${BaseAPI}/api/cluster/${props._id}`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
          ...authHeader()
        },
        body: JSON.stringify(cluster),
      });

      if (response.status === 200) {
        const data = await response.json();
        setCluster(data);
        Swal.fire({
          title: "Success",
          text: "Updated Successfully",
          icon: "success",
          confirmButtonText: "OK",
        }).then(() => {
          toggle();
          handleUpdate(livePage);
          fetchClusterManagerList();
        });
      } else if (response.status === 400) {
        Swal.fire({
          title: "Error",
          text: "ClusterId already exists in the database",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      console.error("Error updating cluster:", error);
      Swal.fire({
        title: "Error",
        text: "Failed to update cluster",
        icon: "error",
        confirmButtonText: "OK",
      });
    }
  };

  return (
    <>
      <Col xs="12">
         <FontAwesomeIcon
          icon={faPencilAlt}
          className="sidebar-text"
          onClick={() => {
            toggle();
            ClusterEdit();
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
           <ModalHeader className="p-2 mt-3" toggle={toggle}>
          <Row className="align-items-center">
          <Col xs={8} className="text-start">
             <span>{cluster.clusterCode}</span>
         </Col>
          <Col xs="4" className="d-flex justify-content-end align-items-center updatebtn">
               <div className="d-flex">
                   <Button className="btn btn-success me-2" onClick={handleSubmit}>
                    Update
                  </Button>
                   <Button className="btn btn-danger" onClick={toggle}>
                   Cancel
                  </Button>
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
                                  md="5"
                                >
                                  Cluster Id
                                </Label>
                                <Col md="7">
                                  <Input
                                    id="example-text-input"
                                    type="text"
                                    name="clusterCode"
                                    readOnly
                                    value={cluster.clusterCode}
                                    onChange={handleChange}
                                  />
                                </Col>
                              </FormGroup>
                              <FormGroup className="row">
                                <Label
                                  className="form-control-label"
                                  htmlFor="example-text-input"
                                  md="5"
                                >
                                  Cluster Name
                                </Label>
                                <Col md="7">
                                  <Input
                                    id="example-text-input"
                                    type="text"
                                    name="clusterName"
                                    value={cluster.clusterName}
                                    onChange={handleChange}
                                  />
                                </Col>
                              </FormGroup>
                              <FormGroup className="row">
                                <Label
                                  className="form-control-label"
                                  htmlFor="example-text-input"
                                  md="5"
                                >
                                  Cluster Manager
                                </Label>
                                <Col md="7">
                                  <Input
                                    id="example-text-input"
                                    type="select"
                                    value={cluster.clusterManagerId}
                                    name="clusterManagerId"
                                    onChange={handleChange}
                                  >
                                    {console.log('managerid',cluster.clusterManagerId)}
                                    {isClusterManagerListFetched && clusterManagerList.map((clusterManager, index) => (
                                      <option key={index} value={clusterManager._id}>
                                        {clusterManager.firstName} {clusterManager.lastName}
                                      </option>
                                    ))}
                                  </Input>
                                </Col>
                              </FormGroup>
                              <FormGroup className="row">
                                <Label
                                  className="form-control-label"
                                  htmlFor="example-text-input"
                                  md="5"
                                >
                                  Contact Detail
                                </Label>
                                <Col md="7">
                                  <Input
                                    id="example-text-input"
                                    type="text"
                                    value={cluster.contactDetail}
                                    name="contactDetail"
                                    readOnly
                                  />
                                   {console.log('contactDetail',cluster.contactDetail)}
                                </Col>
                              </FormGroup> 
                            </div>
                            <div className="col-sm">
                              <FormGroup className="row">
                                <Label
                                  className="form-control-label"
                                  htmlFor="example-text-input"
                                  md="4"
                                >
                                  State
                                </Label>
                                <Col md="6">
                                  <Input
                                    id="example-text-input"
                                    type="select"
                                    disabled
                                    value={cluster.state}
                                    name="state"
                                    onChange={(e) => {
                                      handleStateChange(e.target.value);
                                      handleChange(e);
                                    }}
                                  >
                                    {stateList && Array.isArray(stateList) && stateList.map((states, index) => {
                                      return (
                                        <option key={index} value={states._id}>
                                          {states.name}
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
                                  District
                                </Label>
                                <Col md="6">
                                  <Input
                                    id="example-text-input"
                                    type="select"
                                    value={cluster.district}
                                    name="district"
                                    onChange={(e) => {
                                      handleChange(e);
                                    }}
                                  >
                                    {districtFlag === true ? (
                                      <option>Select District</option>
                                    ) : (
                                      <option selected>
                                        {cluster.district}
                                      </option>
                                    )}

                                    {filteredDistricts && Array.isArray(filteredDistricts) && filteredDistricts.map((filters, index) => {
                                      return (
                                        <option key={index}>
                                          {filters.name}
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
                                  Village
                                </Label>
                                <Col md="6">
                                  <Input
                                    id="example-text-input"
                                    type="text"
                                    name="village"
                                    value={cluster.village}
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
                                  Latitude
                                </Label>
                                <Col md="6">
                                  <Input
                                    id="example-text-input"
                                    type="text"
                                    name="latitude"
                                    value={cluster.latitude}
                                    onChange={(e) => {
                                      const check = e.target.value;
                                      const flag = true;
                                      for (var i of check) {
                                        if (!"0123456789.".includes(i)) {
                                          flag = false;
                                        }
                                      }
                                      if (flag) {
                                        handleChange(e);
                                        setErrorLatitude(false);
                                      }
                                    }}
                                  />
                                  <div className="my-2">
                                    {errorLatitude === true ? (
                                      <span style={{ color: "red" }}>
                                        Please Enter Correct Latitude
                                      </span>
                                    ) : (
                                      ""
                                    )}
                                  </div>
                                </Col>
                              </FormGroup>
                            </div>

                            <div className="col-sm">
                              <FormGroup className="row">
                                <Label
                                  className="form-control-label"
                                  htmlFor="example-text-input"
                                  md="4"
                                >
                                  Longitude
                                </Label>
                                <Col md="6">
                                  <Input
                                    id="example-text-input"
                                    type="text"
                                    name="longitude"
                                    value={cluster.longitude}
                                    onChange={(e) => {
                                      const check = e.target.value;
                                      const flag = true;
                                      for (var i of check) {
                                        if (!"0123456789.".includes(i)) {
                                          flag = false;
                                        }
                                      }
                                      if (flag) {
                                        handleChange(e);
                                        setErrorLongitude(false);
                                      }
                                    }}
                                  />
                                  <div className="my-2">
                                    {errorLongitude === true ? (
                                      <span style={{ color: "red" }}>
                                        Please Enter Correct Longitude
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
                                  Office Address
                                </Label>
                                <Col md="6">
                                  <Input
                                    id="example-text-input"
                                    type="textarea"
                                    value={cluster.officeAddress}
                                    name="officeAddress"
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
                                  UPI ID
                                </Label>
                                <Col md="6">
                                  <Input
                                    id="example-text-input"
                                    type="text"
                                    value={cluster.upiId}
                                    name="upiId"
                                    onChange={handleChange}
                                  />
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
                <ModalHeader>Do you want to exit ?</ModalHeader>
                <ModalBody className="text-center">
                  {" "}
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
      </Col>
    </>
  );
};

export default ClusterEdit;
