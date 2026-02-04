import React, { useState, useEffect } from "react";
import { Link} from "react-router-dom";
import { Button, Table, Col, Modal, ModalHeader, ModalBody,Row } from "reactstrap";
import Moment from "react-moment";
import Swal from "sweetalert2";
import authHeader from "../../services/auth-header";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUpload, faTrash ,faPencilAlt, faEye,faInfoCircle} from "@fortawesome/free-solid-svg-icons";


const PlotView = ({ props,farmerId, handleUpdate, plotCountUpdate }) => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [plot, setPlot] = useState([]);
  const [stateData, setStateData] = useState([]);
  const [stateId, setStateId] = useState("");
  const [modal, setModal] = useState(false);
  const [nestedModal, setNestedModal] = useState(false);
  const [closeAll, setCloseAll] = useState(false);
  const [machineIds, setMachineIds] = useState([]);
  const [selectedMachineId, setSelectedMachineId] = useState('');

  //function for handling toggle for modal
  const toggle = () => setModal(!modal);
  const toggleNested = () => {
    setNestedModal(!nestedModal);
    setCloseAll(false);
  };
  const toggleAll = () => {
    setNestedModal(!nestedModal);
    setCloseAll(true);
  };

  //function for getting plot data by objectId
  const PlotView = () => {
    fetch(`${BaseAPI}/api/plot/plotById/${props._id}`, {
      method: "GET",
      headers: authHeader(),
    }).then((plot) => {
      plot.json().then((data) => {
        console.log(data);
        setPlot(data);
        setStateId(data.state);
      });
    });
  };
  
  //hooks call for state name by objectId
  useEffect(() => {
    fetch(`${BaseAPI}/api/state/${stateId}`, {
      method: "GET",
      headers: authHeader(),
    }).then((stateData) => {
      stateData.json().then((state) => {
        setStateData(state);
      });
    });
  }, []);

  //function for delete plot
  const DeletePlot = () => {
    fetch(`${BaseAPI}/api/plot/${props._id}`, {
      method: "DELETE",
      headers: authHeader(),
    }).then((res) => {
      if (res.status === 200) {
        Swal.fire({
          title: "Success",
          text: "Deleted Successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
      }
      res.json().then((data) => {
        handleUpdate();
        plotCountUpdate();
      });
    });
  };

  // Function to fetch machine IDs based on the farmer ID

  const fetchDataForIds = () => {
    fetch(`${BaseAPI}/api/farm-machine/operation-history/farmer/${farmerId}`, {
      method: "GET",
      headers: authHeader(),
    }).then((plot) => {
      plot.json().then((data) => {
        setMachineIds(data);
      });
    });
  }; 

  return (
    <>
      <Col lg="12">
        {/* <Link
          className="sidebar-text "
          onClick={() => {
            PlotView();
            toggle();
            fetchDataForIds();
          }}
        >
          {" "}
         Details
        </Link> */}
         <FontAwesomeIcon
         icon={faEye}
         className="icon-btn"
         onClick={() => {
          PlotView();
          toggle();
          fetchDataForIds();
        }}
       />
        <Modal size="xl" isOpen={modal} className="p-0" toggle={toggle}>
          <ModalHeader toggle={toggle}>
          <Row className="align-items-center">
                <Col xs={4} className="text-start">
                  <span>
                     {plot.plotId}
                  </span>
                </Col>
                <Col
                  xs={8}
                  className="d-flex justify-content-end delete-btn"
                  style={{ minWidth: "525px",marginTop:"-32px",marginLeft:"390px" }}
                >
            <Button
              color="danger"
              onClick={() => {
                toggleNested();
              }}
            >
              Delete
            </Button>
            </Col>
            </Row>
          </ModalHeader>
          <ModalBody>
            <Table bordered>
              <thead>
                <tr>
                  <th style={{width:'200px'}}>Plot Id</th>
                  <td style={{width:'300px'}}>{plot.plotId}</td>
                  <th style={{width:'200px'}}>Latitude</th>
                  <td style={{width:'300px'}}>{plot.latitude}</td>
                </tr>
                <tr>
                  <th>Cluster Id</th>
                  <td>{plot.clusterId}</td>
                  <th>Longitude</th>
                  <td>{plot.long}</td>
                </tr>
                <tr>
                  <th>Village</th>
                  <td>{plot.village}</td>
                  <th>Plot Shape</th>
                  <td>{plot.plotShape}</td>
                </tr>
                <tr>
                  <th>State</th>
                  <td>
                    {/* {stateData && stateData?.map((state) => {
                      return (
                        <>
                          {state._id === stateId ? <td>{state.name}</td> : ""}
                        </>
                      );
                    })}  */}
                    {stateData && stateData.find(state => state._id === stateId)?.name || "N/A"}
                  </td>
                  <th>Soil Type</th>
                  <td>{plot.soilType}</td>
                </tr>
                <tr>
                  <th>District</th>
                  <td>{plot.district}</td>
                  <th>Area (acre)</th>
                  <td>{plot.areaOfPlot} acre</td>
                </tr>

                <tr>
                  <th>Perimeter</th>
                  <td>{plot.perimeterOfPlot} meter</td>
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
                  {/* {machineIds.map((item, index) => (  */}
              {machineIds
                .filter(item => item.plotId === plot.plotId)
                .map((item, index) => (
                        <tbody key={index}>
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
                      ))
                    }
                </Table>
            <Modal
              className="text-center"
              isOpen={nestedModal}
              toggle={toggleNested}
              onClosed={closeAll ? toggle : undefined}
            >
              <ModalHeader>Do you want to Delete Record</ModalHeader>
              <ModalBody className="text-center">
                <Link to={`/plot/${plot.farmerId}`}>
                  <Button
                    color="danger"
                    onClick={() => {
                      toggleAll();
                      DeletePlot();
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

export default PlotView;
