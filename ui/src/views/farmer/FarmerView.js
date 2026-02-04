import React, { useState, useEffect } from "react";
import { Link  } from "react-router-dom";
import { Button, Table, Col, Modal, ModalHeader, ModalBody,Row } from "reactstrap";
import authHeader from "../../services/auth-header";
import Moment from "react-moment";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencilAlt, faTrash ,faEye} from "@fortawesome/free-solid-svg-icons";

const FarmerView = ({ props, handleUpdate,cropName }) => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [farmer, setFarmer] = useState({});
  const [cropId, setCropId] = useState("");
  const [modal, setModal] = useState(false);
  const [nestedModal, setNestedModal] = useState(false);
  const [closeAll, setCloseAll] = useState(false);
  const [history, setHistory] = useState([]);
  const [plot, setPlot] = useState([]);
  const [selectedPlot, setSelectedPlot] = useState([]);
  const [farmerPlotList, setFarmerPlotList] = useState([]);
  const [selectedMachineId, setSelectedMachineId] = useState([]);

  //function for handling toggle for modal
  const toggle = () => {
    setModal(!modal);
    if (!modal) {
      const fetchPlotData = async () => {
        try {
          const res = await fetch(
            `${BaseAPI}/api/plot/farmer/${props._id}/?page=1&size=${size}`,
            {
              method: "GET",
              headers: authHeader(),
            }
          );
          const data = await res.json();
            setFarmerPlotList(data);
        } catch (error) {
          console.error("Error fetching plot data:", error);
        }
      };
  
      fetchPlotData();
    }
  };

  const toggleNested = () => {
    setNestedModal(!nestedModal);
    setCloseAll(false);
  };
  const toggleAll = () => {
    setNestedModal(!nestedModal);
    setCloseAll(true);
  };

  //function for getting farmer data according to objectId
  const FarmerView = () => {
    fetch(`${BaseAPI}/api/farmer/${props._id}`, {
      method: "GET",
      headers: authHeader(),
    }).then((farmer) => {
      farmer.json().then((data) => {
        setCropId(data.cropType);
        console.log(data);
        setFarmer(data);
      });
    });
  };

  //function for DELETE API
  const DeleteFarmer = () => {
    fetch(`${BaseAPI}/api/farmer/${props._id}`, {
      method: "DELETE",
      headers: authHeader(),
    }).then((res) => {
      if (res.status === 200) {
        Swal.fire({
          title: "Success",
          text: "Deleted Successfully!",
          icon: "success",
          confirmButtonText: "OK",
        })
        .then(() => {
          window.location.reload();
        });
      }
      res.json().then((data) => {
        handleUpdate();
      });
    });
  };

  //function to get all machines against farmer id
  
  const History = () => {
    let originalId = props.farmerId;
    const result = originalId !== undefined ? originalId : "";
    const ids = [result, result.toUpperCase()];

    const fetchDataForIds = ids.map((id) => {
      return fetch(`${BaseAPI}/api/farm-machine/operation-history/farmer/${props.farmerId}`, {
        method: "GET",
        headers: authHeader(),
      })
        .then((response) => response.json())
        .catch((error) => {
          console.error(`Error fetching history data for ${id}:`, error);
          return [];
        });
    });

    Promise.all(fetchDataForIds)
      .then((historyDataArray) => {
        const uniqueHistorySet = new Set();

        historyDataArray.forEach((historyArray) => {
          historyArray.forEach((entry) => {
            uniqueHistorySet.add(JSON.stringify(entry));
          });
        });

        const uniqueHistoryArray = Array.from(uniqueHistorySet, JSON.parse);

        setHistory(uniqueHistoryArray);
      })
      .catch((error) => {
        console.error("Error fetching history data for both IDs:", error);
      });
  };
  const plotIdExist = history.some(item => !item.plotId);

  useEffect(() => {
    if (modal) {
    fetch(`${BaseAPI}/api/plot/${props._id}`, {
      method: "GET",
      headers: authHeader(),
    }).then((data) => {
      data.json().then((data) => {
        var templot = [];
        for (var i of data) {
          templot.push({
            latitude: i.latitude,
            longitude: i.long,
            clusterId: i.clusterId,
            plotId: i.plotId,
            areaOfPlot: i.areaOfPlot,
            village: i.village,
            perimeter: i.perimeterOfPlot,
            cultivationDate: i.cultivationDate,
          });
        }
        setPlot(templot);
      });
    });
  }}, [modal,props.farmerId]);

  let size = 3;

  //function for getting plot data by plotId

  const handlePlotClick = (plotId) => {
    fetch(`${BaseAPI}/api/plot/plotById/${plotId}`, {
      method: "GET",
      headers: authHeader(),
    }).then((plot) => {
      plot.json().then((data) => {
        setSelectedPlot(data);
      });
    });
  };

  return (
    <>
      <Col lg="12">
        {/* <Link
          className="sidebar-text "
          onClick={() => {
            FarmerView();
            History();
            toggle();
          }}
        >
          {" "}
          View
        </Link> */}
        <FontAwesomeIcon
          icon={faEye}
          className="sidebar-textt"
          onClick={() => {
            toggle();
            FarmerView();
            History();
          }}
        />
        <Modal size="lg" isOpen={modal} className="p-0" toggle={toggle}>
          <ModalHeader toggle={toggle}>
          <Row className="align-items-center">
                <Col xs={8} className="text-start">
                  <span>
                    {farmer.firstName} {farmer.lastName}
                  </span>
                </Col>
                <Col
                  xs={4}
                  className="d-flex justify-content-end delete-btn"
                  style={{ minWidth: "200px" }}
                >
                <Link to={"/farmer"}>
                  <Button
                    color="danger"
                    className="cross-btn"
                    onClick={() => {
                      toggleNested();
                    }}
                  >
                    Delete
                  </Button>
                </Link>
              </Col>
            </Row>
          </ModalHeader>
          <ModalBody>
            <Table bordered>
              <thead>
                {/* <tr>
                  <th>Owner Type</th>
                  <td>{farmer.ownerType}</td>
                </tr>
                <tr>
                  <th>Contact Detail</th>
                  <td>{farmer.contact}</td>
                </tr>

                <tr>
                  <th>Cluster Id</th>
                  <td>{farmer.clusterId}</td>
                </tr>
                <tr>
                  <th>Farming Season</th>
                  <td>{farmer.farmingSeason}</td>
                </tr>
                <tr>
                  <th>Crop Type</th>
                  {cropName.map((data) => {
                    return (
                      <>{data._id === cropId ? <td>{data.name}</td> : ""}</>
                    );
                  })}
                </tr>
                <tr>
                  <th>Veriety</th>
                  <td>{farmer.cropSubType}</td>
                </tr> */}
                <tr>
                  <th className="w-50">Address</th>
                  <td className="w-50">{farmer.address}</td>
                </tr>
                <tr>
                  <th className="w-50">Machines</th>
                  <td className="w-50">
                    {Array.from(new Set(history.map(item => item.machineId))).map(uniqueMachineId => (
                      <tr key={uniqueMachineId}>
                        <td >{uniqueMachineId}</td>
                      </tr>
                    ))}
                  </td>
                </tr>
              </thead>
            </Table>

            {plotIdExist && (
              <>
                <strong>Machine List</strong>
                <Table id="table-to-xls" responsive bordered>
                  <thead className="thead-light">
                    <tr>
                      <th>Machine Id</th>
                      <th>Sheduled Date</th>
                      <th>Service Date</th>
                      <th>Start Time</th>
                      <th>Stop Time</th>
                      <th>Assign Plot</th>
                    </tr>
                  </thead>
                  {history.map((item, index) => {

                    if (!item.plotId) {
                      return (
                        <tbody>
                          <tr onClick={() => handlePlotClick(item._id)} style={{ cursor: 'pointer' }}>
                            <td>{item.machineId}</td>
                            <td>
                              <Moment format="MMM DD YYYY">
                                {item.scheduleDate}
                              </Moment>
                            </td>
                            <td>
                              <Moment format="MMM DD YYYY">
                                {item.startTime}
                              </Moment>
                            </td>
                            <td>
                              <Moment format="HH:mm:ss">
                                {item.startTime}
                              </Moment>
                            </td>
                            <td>
                              <Moment format="HH:mm:ss">{item.stopTime}</Moment>
                            </td>
                            <td>
                              <select
                              value={selectedMachineId}
                              onChange={(e) => setSelectedMachineId(e.target.value)}
                              >
                                <option value="">Select Plot</option>
                                {farmerPlotList.map((item) => (
                                  <option key={item.plotId} value={item.plotId}>
                                    {item.plotId}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        </tbody>
                      )
                    }
                  })}
                </Table>
              </>
            )}

            <strong>Plot List</strong>
            <Table id="table-to-xls" responsive bordered>
              <thead className="thead-light">
                <tr>
                  <th>Plot Id</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                </tr>
              </thead>
              {farmerPlotList.map((item, index) => (
                <tbody>
                  <tr onClick={() => handlePlotClick(item._id)}
                    style={{ cursor: 'pointer', backgroundColor: selectedPlot.plotId === item.plotId ? '#c5ebcb' : 'white' }}>
                    <td>{item.plotId}</td>
                    <td>{item.latitude}</td>
                    <td>{item.long}</td>
                  </tr>
                </tbody>

              ))}
            </Table>

            {selectedPlot.plotId && (
              <>
                <Table bordered>
                  <thead>
                    <tr>
                      <th>{selectedPlot.plotId}</th>
                    </tr>
                    <tr>
                      <th>Cluster Id</th>
                      <td>{selectedPlot.clusterId}</td>
                    </tr>
                    <tr>
                      <th>Village</th>
                      <td>{selectedPlot.village}</td>
                      <th>District</th>
                      <td>{selectedPlot.district}</td>
                    </tr>
                    <tr>
                      {/* <th>State</th>
                  <td>
                    {stateData.map((state) => {
                      return (
                        <>
                          {state._id === stateId ? <td>{state.name}</td> : ""}
                        </>
                      );
                    })}
                  </td> */}
                      <th>Plot Shape</th>
                      <td>{selectedPlot.plotShape}</td>
                      <th>Soil Type</th>
                      <td>{selectedPlot.soilType}</td>
                    </tr>
                    <tr>
                      <th>Area (acre)</th>
                      <td>{selectedPlot.areaOfPlot} acre</td>
                      <th>Perimeter</th>
                      <td>{selectedPlot.perimeterOfPlot} meter</td>
                    </tr>
                  </thead>
                </Table>

                <strong>Machine List</strong>
                <Table id="table-to-xls" responsive bordered>
                  <thead className="thead-light">
                    <tr>
                      <th>Machine Id</th>
                      <th>Sheduled Date</th>
                      <th>Service Date</th>
                      <th>Start Time</th>
                      <th>Stop Time</th>
                    </tr>
                  </thead>
                  {history.map(item => {
                    if (item.plotId === selectedPlot.plotId) {
                      return (
                        <tbody>
                          <tr style={{ cursor: 'pointer' }}>
                            <td>{item.machineId}</td>
                            <td>
                              <Moment format="MMM DD YYYY">
                                {item.scheduleDate}
                              </Moment>
                            </td>
                            <td>
                              <Moment format="MMM DD YYYY">
                                {item.startTime}
                              </Moment>
                            </td>
                            <td>
                              <Moment format="HH:mm:ss">
                                {item.startTime}
                              </Moment>
                            </td>
                            <td>
                              <Moment format="HH:mm:ss">{item.stopTime}</Moment>
                            </td>
                          </tr>
                        </tbody>
                      );
                    }
                    return null;
                  })}
                </Table>
              </>
            )}

            <Modal
              className="text-center"
              isOpen={nestedModal}
              toggle={toggleNested}
              onClosed={closeAll ? toggle : undefined}
            >
              <ModalHeader>Do you want to Delete Record ?</ModalHeader>
              <ModalBody className="text-center">
                <Link to={"/farmer"}>
                  <Button
                    color="danger"
                    onClick={() => {
                      toggleAll();
                      DeleteFarmer();
                    }}
                  >
                    Yes
                  </Button>
                </Link>
                &nbsp; &nbsp;
                <Button color="success" onClick={toggleNested}>
                  No           
                </Button>
              </ModalBody>
            </Modal>
          </ModalBody>
        </Modal>
      </Col>
    </>
  );
};

export default FarmerView;
