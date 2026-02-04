import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  FormGroup,
  Input,
  Label,
  Row,
  Modal,
  Form,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import Swal from "sweetalert2";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import authHeader from "../../services/auth-header";

const PlotRegister = (props) => {
  let history = useNavigate();
  const { farmerId } = useParams();
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [plotId, setPlotId] = useState("");
  const [village, setVillage] = useState("");
  const [latitude, setLatitude] = useState("");
  const [long, setLong] = useState("");
  const [selectedCluster, setSelectedCluster] = useState({
    _id: "",
    clusterCode: "",
  });
  const [areaOfPlot, setAreaOfPlot] = useState("");
  const [perimeterOfPlot, setPerimeterOfPlot] = useState("");
  const [plotShape, setPlotShape] = useState("");
  const [soilType, setSoilType] = useState("");
  const [cluster, setCluster] = useState([]);
  const [errorLongitude, setErrorLongitude] = useState(false);
  const [errorLatitude, setErrorLatitude] = useState(false);
  const [stateList, setStateList] = useState([]);
  const [googleEarthLink, setGoogleEarhLink] = useState("");
  const [error, setError] = useState("");
  const [farmerData, setFarmerData] = useState("");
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
  //function for setting state for modal
  const [modal, setModal] = useState(false);
  const [unmountOnClose, setUnmountOnClose] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedState, setSelectedState] = useState({
    _id: "",
    stateName: "",
  });

  //function for handling toggle for modal
  const toggle = () => setModal(!modal);
  const changeUnmountOnClose = (e) => {
    let { value } = e.target;
    setUnmountOnClose(JSON.parse(value));
  };

  const handlePlotIdChange = (e) => {
    const inputPlotId = e.target.value;
    const cleanedPlotId = inputPlotId.replace(/\D/g, "").slice(0, 2);

    if (cleanedPlotId.length === 2) {
      setPlotId(cleanedPlotId);
      setError("");
    } else {
      setPlotId(cleanedPlotId);
      setError("Please enter a valid 2-digit Plot ID.");
    }
  };

  const handleClusterChange = (e) => {
    const selectedOption = cluster.find((item) => item._id === e.target.value);
    const updatedFarmer = {
      ...farmer,
      _clusterId: e.target.value,
      clusterId: selectedOption ? selectedOption.clusterCode : "",
    };
    setFarmer(updatedFarmer);
    setSelectedCluster({
      _id: e.target.value,
      clusterCode: selectedOption ? selectedOption.clusterCode : "",
    });
     
    setSelectedDistrict(selectedOption.district);
    const defaultState = stateList.find((state) => state._id === selectedOption.state);
    setSelectedState({
      _id: defaultState._id,
      stateName: defaultState.name,
    });

  };

  useEffect(() => {
    fetch(`${BaseAPI}/api/farmer/${farmerId}`, {
      method: "GET",
      headers: authHeader(),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch farmer data");
        }
        return response.json();
      })
      .then((data) => {
        setFarmerData(data);
        setFarmer(data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, [farmerId]);

  //function for POST API for adding plot
  const AddPlot = (e) => {
    e.preventDefault();
    // if (!latitude.includes(".")) {
    //   setErrorLatitude(true);
    //   return;
    // }
    // if (!long.includes(".")) {
    //   setErrorLongitude(true);
    //   return;
    // }
    const combinedPlotId = farmer.farmerId + (plotId || "");;
    let registerplot = {
      farmerId: farmerId,
      plotId: combinedPlotId,
      state: selectedState._id,
      clusterId: farmer.clusterId,
      _clusterId: selectedCluster._id,
      village: village,
      district: selectedDistrict,
      latitude: latitude,
      long: long,
      areaOfPlot: areaOfPlot,
      perimeterOfPlot: perimeterOfPlot,
      plotShape: plotShape,
      soilType: soilType,
      googleEarthLink: googleEarthLink,
    };
    fetch(`${BaseAPI}/api/plot`, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(registerplot),
    })
      .then((res) => {
        if (res.status === 200) {
          return res.json();
        } else if (res.status === 400) {
          return res.json().then((data) => {
            throw new Error(data.message);
          });
        } else {
          throw new Error("Error adding farmer");
        }
      })
      .then((data) => {
        Swal.fire({
          title: "Success",
          text: "Registered Successfully",
          icon: "success",
          confirmButtonText: "OK",
        });
        history(`/plot/${farmerId}`);
      })
      .catch((error) => {
        Swal.fire({
          title: "Error",
          text: error.message,
          icon: "error",
          confirmButtonText: "OK",
        });
        console.error(error);
      });
  };

  //hooks call for state dropdown
  const fetchStateData = async () => {
    try {
      const response = await fetch(`${BaseAPI}/api/state`, {
        method: "GET",
        headers: authHeader(),
      });
      if (!response.ok) {
        throw new Error("Failed to fetch state data");
      }
      const data = await response.json();
      setStateList(data);
    } catch (error) {
      console.error("Error fetching state data:", error);
    }
  };

  useEffect(() => {
    fetchStateData(); 
  }, []);

  //hooks call for cluster dropdown
  useEffect(() => {
    fetch(`${BaseAPI}/api/cluster`, {
      method: "GET",
      headers: authHeader(),
    }).then((cluster) => {
      cluster.json().then((data) => {
        setCluster(data);
      });
    });
  }, []);


  useEffect(() => {
    if (farmer._id) {
      fetch(`${BaseAPI}/api/farmer/countFarmersPlots/${farmer._id}`, {
        method: "GET",
        headers: authHeader(),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && Array.isArray(data) && data.length > 0) {
            const plotIds = data.map(plot => parseInt(plot.plotId.slice(-2), 10))
            .filter(id => !isNaN(id));
            const maxPlotId = Math.max(...plotIds);
            const highestPlotId = (!isNaN(maxPlotId) ? maxPlotId + 1 : 1).toString().padStart(2, "0");
            setPlotId(highestPlotId);
          } else {
            setPlotId("01");
          }
        })
        .catch((error) => {
          console.error("Error fetching plot count:", error);
        });
    }
  }, [farmer._id]);

  useEffect(() => {
    if (farmer._clusterId) { 
      fetch(`${BaseAPI}/api/cluster`, {
        method: "GET",
        headers: authHeader(),
      })
        .then((clusterResponse) => {
          if (!clusterResponse.ok) {
            throw new Error("Failed to fetch cluster data");
          }
          return clusterResponse.json();
        })
        .then((clusterData) => {
          setCluster(clusterData);
          const defaultCluster = clusterData.find((cluster) => cluster._id === farmer._clusterId);
          if (defaultCluster) {
            setSelectedCluster(defaultCluster);
            setSelectedDistrict(defaultCluster.district);
              if (stateList.length > 0) {
              const defaultState = stateList.find((state) => state._id === defaultCluster.state);
              if (defaultState) {
                setSelectedState({
                  _id: defaultState._id,
                  stateName: defaultState.name,
                });
              }
            }
          }
        })
        .catch((error) => {
          console.error("Error fetching cluster data:", error);
        });
    }
  }, [farmer._clusterId, stateList]);
  
  return (
    <>
      <Col lg="12">
        <Col className="container-fluid">
          <Col lg="12">
            <Row>
              {/* Sidebar */}
              <Col className="start-end  bg-white" lg="2">
                <Sidebar />
              </Col>

              {/* Header */}
              <Col className="end-start" lg="10">
                <Header />

                {/* Body */}
                <Col>
                  <Col>
                    <Row>
                      <Col xs="12">
                        <Form onSubmit={AddPlot}>
                          <Card className="rounded-0 p-4">
                            <Col className="m-2">
                              <Row>
                                <Col xs="10">
                                <h4>
                                <b>Plot</b>
                                <span className="font-size-5">
                                 <>
                                   &nbsp;({farmerData.firstName}&nbsp;{farmerData.lastName}&nbsp;{farmerData.farmerId})
                                 </>
                                </span>
                                </h4>
                                </Col>
                                <Col xs="1">
                                  <Button color="success" type="submit">
                                    Submit
                                  </Button>
                                  <Modal
                                    isOpen={modal}
                                    toggle={toggle}
                                    unmountOnClose={unmountOnClose}
                                    className="text-center"
                                  >
                                    <ModalHeader toggle={toggle}>
                                      Do you want to Exit
                                    </ModalHeader>
                                    <ModalBody className="text-center">
                                      <Link to={`/farmer`}>
                                        <Button color="danger">Yes</Button>
                                      </Link>
                                      &nbsp; &nbsp;
                                      <Button color="success" onClick={toggle}>
                                        No
                                      </Button>
                                    </ModalBody>
                                  </Modal>
                                </Col>
                                <Col xs="1">
                                  <Button color="danger" onClick={toggle}>
                                    Cancel
                                  </Button>
                                </Col>
                                <Col xs="1">&nbsp;</Col>
                              </Row>
                            </Col>

                            <div>&nbsp;</div>
                            <Row>
                              <div className="col-sm">
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="3"
                                  >
                                    Plot Id
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      placeholder="Plot Id"
                                      id="example-text-input"
                                      type="text"
                                      readOnly
                                      onChange={(e) => setPlotId(e.target.value)}
                                      value={plotId}
                                    />
                                    <div className="my-2">
                                      {error !== "" && (
                                        <span style={{ color: "red" }}>
                                          {error}
                                        </span>
                                      )}
                                    </div>
                                  </Col>
                                </FormGroup>
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="3"
                                  >
                                    Cluster Id
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      placeholder="Cluster Id"
                                      id="example-text-input"
                                      type="select"
                                      required
                                      onChange={handleClusterChange}
                                    >
                                      <option selected value="">
                                        Select ClusterId
                                      </option>
                                      {cluster.map((List, index) => {
                                        return (
                                          <option
                                            key={index}
                                            value={List._id}
                                            selected={
                                              farmer._clusterId === List._id
                                            }
                                          >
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
                                    md="3"
                                  >
                                    Village
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Village"
                                      required
                                      onChange={(e) =>
                                        setVillage(e.target.value)
                                      }
                                    />
                                  </Col>
                                </FormGroup>

                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="3"
                                  >
                                    State
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="State"
                                      required
                                      value={selectedState ? selectedState.stateName : ""}
                                      disabled
                                    />
                                  </Col>
                                </FormGroup>

                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="3"
                                  >
                                    District
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="District"
                                      required
                                      value={selectedDistrict}
                                      disabled
                                    />
                                  </Col>
                                </FormGroup>
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="3"
                                  >
                                    Soil Type
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Soil Type"
                                      onChange={(e) =>
                                        setSoilType(e.target.value)
                                      }
                                    ></Input>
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
                                    Latitude
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      value={latitude}
                                      placeholder="Latitude"
                                      onChange={(e) => {
                                        const check = e.target.value;
                                        const flag = true;
                                        for (var i of check) {
                                          if (!"0123456789.".includes(i)) {
                                            flag = false;
                                          }
                                        }
                                        if (flag) {
                                          setErrorLatitude(false);
                                          setLatitude(e.target.value);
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
                                      value={long}
                                      placeholder="Longitude"
                                      onChange={(e) => {
                                        const check = e.target.value;
                                        const flag = true;
                                        for (var i of check) {
                                          if (!"0123456789.".includes(i)) {
                                            flag(false);
                                          }
                                        }
                                        if (flag) {
                                          setLong(e.target.value);
                                          setErrorLongitude(false);
                                        }
                                      }}
                                    />
                                  </Col>
                                  <div className="my-6">
                                    {errorLongitude === true ? (
                                      <span style={{ color: "red" }}>
                                        Please Enter Correct Longitude
                                      </span>
                                    ) : (
                                      ""
                                    )}
                                  </div>
                                </FormGroup>
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Area(acre)
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Area of Plot (acre)"
                                      onChange={(e) =>
                                        setAreaOfPlot(e.target.value)
                                      }
                                    />
                                  </Col>
                                </FormGroup>
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Perimeter(m)
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Perimeter of Plot (m)"
                                      onChange={(e) =>
                                        setPerimeterOfPlot(e.target.value)
                                      }
                                    />
                                  </Col>
                                </FormGroup>
                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Plot Shape
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Plot Shape"
                                      onChange={(e) =>
                                        setPlotShape(e.target.value)
                                      }
                                    />
                                  </Col>
                                </FormGroup>

                                <FormGroup className="row">
                                  <Label
                                    className="form-control-label"
                                    htmlFor="example-text-input"
                                    md="4"
                                  >
                                    Google Earth Link
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="text"
                                      placeholder="Google Earth Link"
                                      onChange={(e) =>
                                        setGoogleEarhLink(e.target.value)
                                      }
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
              </Col>
            </Row>
          </Col>
        </Col>
      </Col>
    </>
  );
};

export default PlotRegister;