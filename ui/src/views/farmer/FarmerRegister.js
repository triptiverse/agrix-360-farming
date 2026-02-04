import React, { useState, useEffect } from "react";
import { Link, useNavigate} from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Container,
  Form,
  FormGroup,
  Input,
  Label,
  Row,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import Swal from "sweetalert2";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import authHeader from "../../services/auth-header";
import Spinner from "../../components/Spinner";

const FarmerRegister = () => {
  let history = useNavigate();
  const [cluster, setCluster] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [alias, setAlias] = useState("");
  const [farmerId, setFarmerId] = useState("");
  const [contact, setContact] = useState("");
  const [errorFarmerId, setErrorFarmerId] = useState(false);
  const [ownerType, setOwnerType] = useState("");
  const [address, setAddress] = useState("");
  const [farmingSeason, setFarmingSeason] = useState("");
  const [selectedCluster, setSelectedCluster] = useState({
    _id: "",
    clusterCode: ""
  });
  const [cropType, setCropType] = useState("");
  const [cropSubType, setCropSubType] = useState("");
  const [cropTypeList, setCropTypeList] = useState([]);
  const [filteredVariety, setFilteredVariety] = useState([]);
  const [error, setError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [modal, setModal] = useState(false);
  const [unmountOnClose, setUnmountOnClose] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isFarmerIdGenerated, setIsFarmerIdGenerated] = useState(false);

  //function for handling toggle for modal
  const toggle = () => setModal(!modal);
  const changeUnmountOnClose = (e) => {
    let { value } = e.target;
    setUnmountOnClose(JSON.parse(value));
  };
  const BaseAPI = process.env.REACT_APP_SERVER_URL;

  const handleContactChange = (e) => {
    const inputContact = e.target.value;
    const cleanedContact = inputContact.replace(/\D/g, '').slice(0, 10);
    if (cleanedContact.length === 10) {
      setContact(cleanedContact);
      setError('');
    } else {
      setContact(cleanedContact);
      setError('Please enter a valid 10-digit contact number.');
    }
  };
  
  //function for POST API for adding farmer
const AddFarmer = (e) => {
  e.preventDefault();
  const combinedFarmerId =  selectedCluster.clusterCode + farmerId ;
  console.log("combineId",combinedFarmerId)
  if (farmerId.length == 10) {
    setErrorFarmerId(true);
  } if (contact.length !== 10) {
    setError('Please enter a valid 10-digit contact number.');
    return;
  } else {
    let registerFarmer = {
      firstName: firstName,
      lastName: lastName,
      ownerType: ownerType,
      contact: contact,
      address: address,
      farmingSeason: farmingSeason,
      clusterId: selectedCluster.clusterCode,
      _clusterId: selectedCluster._id,
      farmerId: combinedFarmerId,
      alias: alias,
      cropType: cropType,
      cropSubType: cropSubType,
    };
    fetch(`${BaseAPI}/api/farmer`, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(registerFarmer),
    }).then((res) => {
      if (res.status === 200) {
        return res.json();
      } else if (res.status === 400) {
        return res.json().then(data => {
          throw new Error(data.message);
        });
      } else {
        throw new Error('Error adding farmer');
      }
    })
    .then(data => {
      Swal.fire({
        title: "Success",
        text: "Registered Successfully",
        icon: "success",
        confirmButtonText: "OK",
      });
      setFarmerId(data.nextFarmerId);
      history(`/farmer`);
    })
    .catch(error => {
      Swal.fire({
        title: "Error",
        text: error.message,
        icon: "error",
        confirmButtonText: "OK",
      });
      console.error(error);
    });
  }
};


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

  //function for handling croptype and varieties
  const handleCropType = (selected) => {
    fetch(`${BaseAPI}/api/varieties/${selected}`, {
      method: "GET",
      headers: authHeader(),
    }).then((varietyList) => {
      varietyList.json().then((data) => {
        setFilteredVariety(data);
        setCropType(selected);
      });
    });
  };

  const handleInputChange = (e) => {
    let inputValue = e.target.value;
    inputValue = inputValue.replace(/\D/g, '');
    inputValue = inputValue.slice(0, 4);
    setFarmerId(inputValue);

    if (inputValue.length !== 4)  {
      setErrorMessage('Please enter exactly 4 numbers.');
    } else {
      setErrorMessage('');
    }
  };
  
  //hooks call for handling cluster dropdown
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


  const handleClusterChange = async (e) => {
    setLoading(true);
    const selectedClusterId = e.target.value;
    const selectedClusterObject = cluster.find(cluster => cluster._id === selectedClusterId);
    setSelectedCluster(selectedClusterObject);

     try {
      const response = await fetch(`${BaseAPI}/api/farmer/countFarmers/${selectedClusterObject.clusterCode}`, {
        method: "GET",
        headers: authHeader(),
      });
      const data = await response.json();

      let maxFarmerId = 0;
      data.forEach((farmer) => {
        const farmerIdNumericPart = parseInt(farmer.farmerId.replace(selectedClusterObject.clusterCode, ''), 10);
        if (farmerIdNumericPart && farmer.farmerId.startsWith(selectedClusterObject.clusterCode) && farmerIdNumericPart > maxFarmerId) {
          maxFarmerId = farmerIdNumericPart;
        }
      });

      maxFarmerId += 1;
      const formattedMaxFarmerId = String(maxFarmerId).padStart(4, '0');
      setFarmerId(formattedMaxFarmerId);
      setLoading(false);
      setIsFarmerIdGenerated(true);
    } catch (error) {
      console.error("Error fetching farmers:", error);
      setLoading(false);
    }
  };

  

  return (
    <>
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
                {/* Body */}
                <Col>
                  <Col>
                    <Row>
                      <Col xs="12">
                        <Form onSubmit={AddFarmer}>
                          <Card className="rounded-0 p-4">
                            <Col className="m-2">
                              <Row>
                                <Col>
                                  <h4>
                                    <b>Farmer</b>
                                  </h4>
                                </Col>
                                <Col xs="8">&nbsp;</Col>

                                <Col xs="1">
                                <Button color="success" type="submit" disabled={loading || !isFarmerIdGenerated}>
                                    {loading ? <Spinner /> : "Submit"}
                                  </Button>
                                </Col>
                                <Col xs="1">
                                  <Button color="danger" onClick={() => history("/farmer")}>
                                    Cancel
                                  </Button>
                                </Col>
                              </Row>
                            </Col>
                            <Col xs="6">
                            </Col>
                            <div>&nbsp;</div>
                            <Row>
                              <div className="col-sm">
                              <FormGroup className="row">
                              <Label className="form-control-label" htmlFor="example-text-input" md="4">
                                 Farmer Id
                              </Label>
                            <Col md="6">
                             <Input placeholder="Farmer Id" readOnly id="example-text-input" type="text" 
                              value={farmerId.slice(-4)}
                              onChange={handleInputChange}
                             invalid={errorFarmerId}  />
                              {errorMessage && <div style={{ color: 'red' }}>{errorMessage}</div>}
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
                                      placeholder="Name"
                                      id="example-text-input"
                                      type="text"
                                        onChange={(e) => setFirstName(e.target.value.trim())}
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
                                      placeholder="Last Name "
                                      id="example-text-input"
                                      type="text"
                                      onChange={(e) =>
                                        setLastName(e.target.value.trim())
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
                                    Alias
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      placeholder="Alias Name"
                                      id="example-text-input"
                                      type="text"
                                      onChange={(e) =>
                                        setAlias(e.target.value)
                                      }
                                    />
                                  </Col>
                                </FormGroup>
                                <FormGroup className="row">
                                 <Label className="form-control-label" htmlFor="example-text-input" md="4">
                               Contact
                                 </Label>
                              <Col md="6">
                              <Input placeholder="Contact Number"  id="example-text-input"  type="text" value={contact} onChange={handleContactChange}/>
                              {error && <p style={{ color: 'red' }}>{error}</p>}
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
                                      placeholder="Address"
                                      id="example-text-input"
                                      type="textarea"
                                      onChange={(e) =>
                                        setAddress(e.target.value)
                                      }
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
                                      name="clusterSelect"
                                      id="clusterSelect"
                                      onChange={handleClusterChange}
                                      value={selectedCluster._id}
                                    >
                                      <option selected value="">
                                        Select ClusterId
                                      </option>
                                      {cluster.map((List, index) => {
                                        return (
                                          <option key={index} value={List._id}>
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
                                      id="example-text-input"
                                      type="select"
                                      onChange={(e) =>
                                        setFarmingSeason(e.target.value)
                                      }
                                    >
                                      <option selected value="">
                                        Select Farming Season
                                      </option>
                                      <option>Rabbi</option>
                                      <option>Kharip</option>
                                      <option>Zaid</option>
                                      {/* <option>Autumn</option> */}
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
                                      id="example-text-input"
                                      type="select"
                                      onChange={(e) =>
                                        handleCropType(e.target.value)
                                      }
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
                                    Variety
                                  </Label>
                                  <Col md="6">
                                    <Input
                                      id="example-text-input"
                                      type="select"
                                      // required
                                      onChange={(e) =>
                                        setCropSubType(e.target.value)
                                      }
                                    >
                                      <option selected value="">
                                        Select Variety
                                      </option>
                                      {filteredVariety.map((variety) => {
                                        return <option>{variety.name}</option>;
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
                                      id="example-text-input"
                                      type="select"
                                      onChange={(e) =>
                                        setOwnerType(e.target.value)
                                      }
                                    >
                                      <option selected value="">
                                        Select Owner Type
                                      </option>
                                      <option>Owner</option>
                                      <option>Lease</option>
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
    </>
  );
};

export default FarmerRegister;