import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Table, Col, Modal, ModalHeader, ModalBody } from "reactstrap";
import Moment from "react-moment"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faPencilAlt, faTrash } from "@fortawesome/free-solid-svg-icons";
import authHeader from "../../services/auth-header";

const OperationHistory = ({ props }) => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [farmer, setFarmer] = useState({});
  const [history, setHistory] = useState([]);
  const [modal, setModal] = useState(false);

  //function for handling toggle for modal
  const toggle = () => setModal(!modal);

  //fetching farmerdata according to objectId
  const FarmerData = () => {
    fetch(`${BaseAPI}/api/farmer/${props._id}`, {
      method: "GET",
      headers: authHeader(),
    }).then((farmer) => {
      farmer.json().then((data) => {
        setFarmer(data);
      });
    });
  };

  const History = () => {
    let originalId = props.farmerId;
    const ids = [originalId, originalId.toLowerCase()];

    const fetchDataForIds = ids.map((id) => {
      return fetch(`${BaseAPI}/api/farm-machine/operation-history/farmer/${id}`, {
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
        const combinedHistoryData = historyDataArray.flat();
        setHistory(combinedHistoryData);
      })
      .catch((error) => {
        console.error("Error fetching history data for both IDs:", error);
      });
  };


  //size per page 
  let size = 10

  //list of machine for first page
  useEffect(() => {
    const getComments = async () => {

    }

  } ,[size])

  return (
    <>
      <Col lg="12 ps-4">
        {/* <Link
          className="sidebar-text "
          onClick={() => {
            FarmerData();
            History();
            toggle();
          }}
        >
          {" "}
          History
        </Link> */}
        <FontAwesomeIcon
          icon={faEye}
          className="sidebar-textt"
          onClick={() => {
            FarmerData();
            History();
            toggle();
          }}
        />
        <Modal size="xl" isOpen={modal} toggle={toggle}>
          <ModalHeader toggle={toggle}>
            {farmer.firstName} {farmer.lastName}
          </ModalHeader>
          <ModalBody>
            <Table bordered>
              <thead>
                <tr>
                  <th>Plot ID</th>
                  <th>Cluster ID</th>
                  <th>Machine ID</th>
                  <th>Driver ID</th>
                  <th>Attachment ID</th>
                  <th>Crop Type</th>
                  <th>Service Date</th>
                  <th>Start Time</th>
                  <th>Stop Time</th>
                </tr>
              </thead>
              {history.map((item)=> (
                <tbody>
                  <tr>
                    <td style={{color:"green"}}><strong>{item.plotId}</strong></td>
                    <td style={{color:"green"}}><strong>{item.clusterId}</strong></td>
                    <td style={{color:"green"}}><strong>{item.machineId}</strong></td>
                    <td style={{color:"green"}}><strong>{item.driverId}</strong></td>
                    <td style={{color:"green"}}><strong>{item.attachmentId}</strong></td>
                    <td style={{color:"green"}}><strong>{item.cropTypeVal}</strong></td>
                    <td style={{color:"green"}}><strong><Moment format="MMM DD YYYY">{item.scheduleDate}</Moment></strong></td>
                    <td style={{color:"green"}}><strong><Moment format="HH:mm:ss">{item.startTime}</Moment></strong></td>
                    <td style={{color:"green"}}><strong><Moment format="HH:mm:ss">{item.stopTime}</Moment></strong></td>
                  </tr>
                </tbody>
              ))} 
             
            </Table>
            <br />
          </ModalBody>
        </Modal>
      </Col>
    </>
  );
};

export default OperationHistory;