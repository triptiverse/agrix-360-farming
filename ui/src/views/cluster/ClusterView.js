import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  Col,
  Row
} from "reactstrap";
import Swal from "sweetalert2";
import authHeader from "../../services/auth-header";
import { GoogleMap, LoadScript, Marker, InfoWindow,KmlLayer } from '@react-google-maps/api';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencilAlt, faTrash,faEye } from "@fortawesome/free-solid-svg-icons";


const ClusterView = ({ props, handleUpdate }) => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [selectedCluster, setSelectedCluster] = useState({
    _id: "",
    clusterCode: ""
  });
  const [cluster, setCluster] = useState({});
  const [stateId, setStateId] = useState("");
  const [stateData, setStateData] = useState([]);
  const [plot, setPlot] = useState([]);
  const [kmlFiles, setKmlFiles] = useState({});
  var pushpinClicked;
  const [infobox, setInfobox] = useState(null);
  const [markers, setMarkers] = useState(null);
  const [mapKey, setMapKey] = useState(1);
  const mapRef = React.useRef(null);
  const [shouldAutoZoom, setShouldAutoZoom] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
    const [modal, setModal] = useState(false);
  const [nestedModal, setNestedModal] = useState(false);
  const [closeAll, setCloseAll] = useState(false);
  const [totalFarmers, setTotalFarmers] = useState(0);
const [totalPlots, setTotalPlots] = useState(0);
const [map, setMap] = useState(null);
  //set the infobox options with the metadata of the pushpin.
  function pushpinClicked(e) {
    if (e.target.metadata) {
      infobox.setOptions({
        location: e.target.getLocation(),
        title: e.target.metadata.title,
        description: e.target.metadata.description,
        visible: true,
      });
    }
  }

  //function for modal/nestedModal toggle
  const toggle = () => {
    setModal(!modal);
    setShouldAutoZoom(true);
    setMapKey((prevKey) => prevKey + 1);
    if (!modal) {
      fetchStateList();
      fetchFarmerAndPlots();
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

  //function for clusterdata according to objectId
  const ClusterView = () => {
    setCluster(props);
    setStateId(props.state);


    fetch(`${BaseAPI}/api/plot/clusterId/${props._id}`, {
      method: "GET",
      headers: authHeader(),
    }).then((data) => {
      data.json().then((data) => {
        var templot = [];
        var tempKmlFiles = {};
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
            kmlFileLinks: i.kmlFileLinks || [],
          });
          tempKmlFiles[i.plotId] = i.kmlFileLinks || [];
        }
        setPlot(templot);
        setKmlFiles(tempKmlFiles);
      });
    });
  };


  //hooks call for state name  according to objectId
  const fetchStateList = () => {
    fetch(`${BaseAPI}/api/state/${stateId}`, {
      method: "GET",
      headers: authHeader(),
    }).then((stateData) => {
      stateData.json().then((state) => {
        setStateData(state);
      });
    });
  };

  const fetchFarmerAndPlots = () => {
    fetch(`${BaseAPI}/api/cluster/farmer/${props.clusterCode}`, {
      method: "GET",
      headers: authHeader(),
    }).then((data) => {
      data.json().then((total) => {
       setTotalFarmers(total.totalFarmers);
       setTotalPlots(total.totalPlots);
      });
    });
  };


  //function to call DELETE API
  const DeleteCluster = () => {
    fetch(`${BaseAPI}/api/cluster/${props._id}`, {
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
      });
    });
  };

  const mapStyles = {
    height: '100vh',
    width: '100%',
  };

  const defaultCenter = { lat: 24.661994, lng: 77.58655 };

  useEffect(() => {
    if (!map) return;

    markers.forEach(marker => {
      marker.setMap(null);
    });

    const newMarkers = plot.map((item, index) => (
      new window.google.maps.Marker({
        position: { lat: item.latitude, lng: item.longitude },
        map: map
      })
    ));

    setMarkers(newMarkers);

    return () => {
      markers.forEach(marker => {
        marker.setMap(null);
      });
    };
  }, [plot, map]);

  useEffect(() => {
    if (modal && shouldAutoZoom && mapRef.current && plot.length > 0 && mapLoaded) {
      const bounds = new window.google.maps.LatLngBounds();
      plot.forEach((item) => {
        if (!isNaN(item.latitude) && !isNaN(item.longitude)) {
          const point = new window.google.maps.LatLng(item.latitude, item.longitude);
          bounds.extend(point);
        }
      });
      const zoomLevel = 8;

      mapRef.current.fitBounds(bounds);
      mapRef.current.setZoom(zoomLevel);
      setShouldAutoZoom(false);
    }
  }, [modal, shouldAutoZoom, plot, mapLoaded]);

  useEffect(() => {
    if (modal === false) {
      setMapLoaded(false);
      setMapKey(null);
      setMarkers([]);
      setKmlFiles({});
    }
  }, [modal]);

  useEffect(() => {
    if (window.google && window.google.maps) {
      setMapLoaded(true); 
    } else {
      console.error('Google Maps API not available');
    }
  }, []);

  const renderedStateName = stateData && Array.isArray(stateData) && stateData.reduce((acc, data) => {
    if (data._id === stateId) {
      return data.name;
    }
    return acc;
  }, null);

  return (
    <>
      <div>
          <FontAwesomeIcon
          icon={faEye}
          className="sidebar-text"
          onClick={() => {
            ClusterView();
            toggle();
          }}
        />
        
        <Modal size="xl" isOpen={modal} toggle={toggle}>
        <ModalHeader  className="p-4 ps-3 mt-1" toggle={toggle}>
            <Row className="align-items-center">
              <Col xs={8} className="text-start d-flex">
                 <span className="d-inline-block farmer-name">
            {cluster.clusterCode}
            </span>
            </Col>
                <Col
                  xs={4}
                  className="d-flex justify-content-end align-items-center updatebtn"
                >
               <div className="d-flex">
            <Link to={"/cluster"}>
              <Button
                color="danger"
                style={{marginLeft:'-90px',marginTop:'-18px',position:"absolute"}}
                onClick={() => {
                  toggleNested();
                }}
              >
                Delete
              </Button>
            </Link>
            </div>
            </Col>
            </Row>
          </ModalHeader>
          <ModalBody>
            <Row>
              <Col sm="4">
                <Table bordered>
                  <thead>
                    <tr>
                      <th>Cluster Id</th>
                      <td>{cluster.clusterCode}</td>
                    </tr>
                    <tr>
                      <th>Cluster Name</th>
                      <td>{cluster.clusterName}</td>
                    </tr>
                    <tr>
                      <th>Cluster Manager</th>
                      <td>{cluster.clusterManager}</td>
                    </tr>
                    <tr>
                      <th>Latitude</th>
                      <td>{cluster.latitude}</td>
                    </tr>
                    <tr>
                      <th>Longitude</th>
                      <td>{cluster.longitude}</td>
                    </tr>
                    <tr>
                      <th>Contact Detail</th>
                      <td>{cluster.contactDetail}</td>
                    </tr>
                    <tr>
                      <th>Village</th>
                      <td>{cluster.village}</td>
                    </tr>
                    <tr>
                      <th>District</th>
                      <td>{cluster.district}</td>
                    </tr>
                    <tr>
                      <th>State</th>
                      <td>{renderedStateName}</td>
                    </tr>
                    <tr>
                      <th>Office Address</th>
                      <td>{cluster.officeAddress}</td>
                    </tr>
                    <tr>
                      <th>No.Of Farmers</th>
                      <td>{totalFarmers}</td>
                    </tr>
                    <tr>
                      <th>No.Of Plots</th>
                      <td>{totalPlots}</td>
                    </tr>
                  </thead>
                </Table>
              </Col>
              <Col sm="8">
                <Row className="g-2 form">
                  <Col sm="12" className="vh-100">
                      <GoogleMap
                        mapContainerStyle={mapStyles}
                        zoom={5}
                        center={defaultCenter}
                        onLoad={(map) =>mapRef.current=map}
                      >
                        {plot.map((item) => (
                          <React.Fragment key={item.plotId}>
                            {kmlFiles[item.plotId] &&
                              kmlFiles[item.plotId].length > 0 &&
                              kmlFiles[item.plotId].map((kmlLink, kmlIndex) => (
                                <KmlLayer key={`${item.plotId}-${kmlIndex}`} url={kmlLink} options={{ preserveViewport: true }} />
                              ))}
                          </React.Fragment>
                        ))}

                        {markers}
                      </GoogleMap>
                  </Col>
                </Row>
              </Col>
            </Row>
            <Modal
              className="text-center"
              isOpen={nestedModal}
              toggle={toggleNested}
              onClosed={closeAll ? toggle : undefined}
            >
              <ModalHeader toggle={toggle}>
                Do you want to Delete Record
              </ModalHeader>
              <ModalBody className="text-center">
                <Link to={"/cluster"}>
                  <Button
                    color="danger"
                    onClick={() => {
                      toggleAll();
                      DeleteCluster();
                    }}
                  >
                    Yes
                  </Button>
                </Link>{" "}
                &nbsp; &nbsp;
                <Button color="success" onClick={toggleNested}>
                  No
                </Button>
              </ModalBody>
            </Modal>
          </ModalBody>
        </Modal>
      </div>
    </>
  );
};

export default ClusterView;
