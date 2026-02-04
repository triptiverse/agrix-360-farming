import React, { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import authHeader from "../../services/auth-header";
import { Card, Col, Row, Table, Button, Modal } from "react-bootstrap";
import { CardBody, Input } from "reactstrap";
import ReactPaginate from "react-paginate";
import { faUpload, faTrash, faPencilAlt, faEye, faMapMarkerAlt } from "@fortawesome/free-solid-svg-icons";
import PlotEdit from "./PlotEdit";
import PlotView from "./PlotView";
import { GoogleMap, LoadScript, Marker, KmlLayer } from "@react-google-maps/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import viewPlotIcon from '../../assets/image/plot.png';
import addPlotIcon from '../../assets/image/add-plot.png';

const BingMap = () => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [map, setMap] = useState(null);
  const { farmerId } = useParams();
  const [farmerPlotList, setFarmerPlotList] = useState([]);
  const [farmer, setFarmer] = useState([]);
  const [pageCount, setpageCount] = useState(0);
  const [plotCount, setPlotCount] = useState("");
  const [query, setQuery] = useState("");
  const [plot, setPlot] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [plotArea, setPlotArea] = useState([]);
  const toggle = () => setDropdownOpen((prevState) => !prevState);
  const [kmlFiles, setKmlFiles] = useState({});
  const [allKmlFiles, setAllKmlFiles] = useState([]);
  const [deleteConfirmationModal, setDeleteConfirmationModal] = useState(false);
  const [plotIdToDelete, setPlotIdToDelete] = useState(null);
  const location = useLocation();
  let kmlLayers = [];
  let mapCircle = null;

  const resetMapState = () => {
    kmlLayers.forEach(layer => layer.setMap(null));
    kmlLayers = [];

    if (mapCircle) {
      mapCircle.setMap(null);
      mapCircle = null;
    }
  };

  const handleTableRowClick = (item, source) => {
    resetMapState();

    if (item.kmlFileLinks && item.kmlFileLinks.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      let kmlLayersLoaded = 0;
      const totalKmlFiles = item.kmlFileLinks.length;

      item.kmlFileLinks.forEach((kmlLink) => {
        const kmlLayer = new window.google.maps.KmlLayer({
          url: kmlLink,
          map: map,
        });

        kmlLayers.push(kmlLayer);

        kmlLayer.addListener('defaultviewport_changed', function () {
          if (kmlLayer.getDefaultViewport()) {
            bounds.union(kmlLayer.getDefaultViewport());
            kmlLayersLoaded += 1;

            if (kmlLayersLoaded === totalKmlFiles) {
              if (!bounds.isEmpty()) {
                map.fitBounds(bounds);
                // Ensure bounds are correctly adjusted after fitBounds
                map.addListener('bounds_changed', () => {
                  const updatedBounds = new window.google.maps.LatLngBounds();
                  updatedBounds.extend(bounds.getNorthEast());
                  updatedBounds.extend(bounds.getSouthWest());
                  map.fitBounds(updatedBounds);
                });
              } else {
                alert("No valid KML files available to display.");
              }
            }
          }
        });
      });
    } else if (source && item.kmlFileLinks.length === 0) {
      alert("Please upload Kml/Kmz File For this Plot");
    }
  };

  const handleViewAllPlots = () => {
    resetMapState();

    if (map && allKmlFiles.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      let kmlLayersLoaded = 0;
      const totalKmlFiles = allKmlFiles.length;
      let isAllKmlProcessed = false;

      allKmlFiles.forEach(kmlLink => {
        const kmlLayer = new window.google.maps.KmlLayer({
          url: kmlLink,
          map: map,
        });

        kmlLayers.push(kmlLayer);

        kmlLayer.addListener('defaultviewport_changed', function () {
          if (kmlLayer.getDefaultViewport()) {
            bounds.union(kmlLayer.getDefaultViewport());
          }
          kmlLayersLoaded += 1;

          if (kmlLayersLoaded === totalKmlFiles) {
            if (!bounds.isEmpty()) {
              const center = bounds.getCenter();
              const radius = calculateRadius(bounds);

              mapCircle = new window.google.maps.Circle({
                center: center,
                radius: radius,
                map: map,
                fillColor: '#FF0000',
                fillOpacity: 0.0,
                strokeColor: '#FF0000',
                strokeOpacity: 0.0,
                strokeWeight: 2
              });


              map.fitBounds(bounds);
              map.addListener('bounds_changed', () => {
                const updatedBounds = new window.google.maps.LatLngBounds();
                updatedBounds.extend(bounds.getNorthEast());
                updatedBounds.extend(bounds.getSouthWest());
                map.fitBounds(updatedBounds);
              });
            } else {
              alert("No valid KML files available to display.");
            }
            isAllKmlProcessed = true;
          }
        });
      });

      // setTimeout(() => {
      //   if (!isAllKmlProcessed) {
      //     alert("Some KML files did not load properly.");
      //   }
      // }, 5000);
    } else {
      alert("No KML files available to display.");
    }
  };

  const calculateRadius = (bounds) => {
    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();
    const distance = window.google.maps.geometry.spherical.computeDistanceBetween(ne, sw);
    const padding = 0;
    return distance / 2 + padding;
  };


  useEffect(() => {
    if (allKmlFiles.length >= 1) {
      handleViewAllPlots();
    }
  }, [allKmlFiles]);



  useEffect(() => {
    const fullPath = location.pathname;
    if (fullPath === "/plot-list") {
      fetch(`${BaseAPI}/api/plot/${farmerId}`, {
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
          console.log("templot", templot)
          setPlot(templot);
          setKmlFiles(tempKmlFiles);
        });
      });
    }
  }, [farmerId, map, location.pathname]);

  useEffect(() => {
    fetch(`${BaseAPI}/api/farmer/${farmerId}`, {
      method: "GET",
      headers: authHeader(),
    }).then((farmer) => {
      farmer.json().then((data) => {
        setFarmer(data);
      });
    });
  }, []);

  //plot count against each farmerId
  useEffect(() => {
    fetch(`${BaseAPI}/api/plot/plotcount/${farmerId}`, {
      method: "GET",
      headers: authHeader(),
    }).then((data) => {
      data.json().then((plot) => {
        setPlotCount(plot.plotCount);
        setpageCount(plot.plotCount);
        const allKmlFiles = plot.plotList.flatMap((plotItem) => plotItem.kmlFileLinks || []);
        setAllKmlFiles(allKmlFiles);
      });
    });
  }, []);

  let size = 3;
  let currentPage = 1;
  //page 1 data
  useEffect(() => {
    const getComments = async () => {
      const res = await fetch(
        `${BaseAPI}/api/plot/page/${farmerId}/?page=${currentPage}&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );
      const data = await res.json();
      const activePlots = data.plot.filter(plot => plot.status === 'active' || !plot.status);
      setFarmerPlotList(activePlots);
      console.log(data);
    };
    getComments();
  }, [farmerId, size, currentPage]);

  // //plot count update
  const plotCountUpdate = () => {
    fetch(`${BaseAPI}/api/plot/plotcount/${farmerId}`, {
      method: "GET",
      headers: authHeader(),
    }).then((data) => {
      data.json().then((plot) => {
        setPlotCount(plot.plotCount);
        setpageCount(plot.plotCount);
      });
    });
  };

  //plots for current page
  const FetchPlot = (currentPage) => {
    fetch(
      `${BaseAPI}/api/plot/page/${farmerId}/?page=${currentPage}&size=${size}`,
      {
        method: "GET",
        headers: authHeader(),
      }
    ).then((plot) => {
      plot.json().then((datalist) => {
        if (datalist.plot.length === 0 && currentPage > 1) {
          FetchPlot(currentPage - 1);
        }
        const combinedPlots = datalist.plot.filter(plot => plot.status === 'active' || !plot.status);
        setFarmerPlotList(combinedPlots);
      });
    });
  };

  const handleUpdate = () => {
    FetchPlot(currentPage);
  };

  //function for handling page click
  const handlePageClick = (data) => {
    const newPage = data.selected + 1;
    localStorage.setItem("page", JSON.stringify(newPage));
    currentPage = newPage;
    if (query.trim().length === 0) {
      FetchPlot(newPage);
    } else {
      filterBySearch(query);
    }
  };

  const nPages = Math.ceil(pageCount / size);

  //set plot area data for pie chart
  useEffect(() => {
    fetch(`${BaseAPI}/api/plot/${farmerId}`, {
      method: "GET",
      headers: authHeader(),
    }).then((data) => {
      data.json().then((data) => {
        var plotArea = [];
        for (var i of data) {
          plotArea.push(i.areaOfPlot);
        }
        setPlotArea(plotArea);
      });
    });
  }, []);

  //sum of plot area
  let total = 0;
  plotArea.forEach((i) => {
    total += parseFloat(i);
  });
  let finalArea = total.toFixed(2);

  //function for search filter by plotId
  var filterBySearch = async (funcquery) => {
    try {
      const res = await fetch(
        `${BaseAPI}/api/plot/plotSearch/data?plotId=${funcquery}&page=${currentPage}&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );
      const data = await res.json();
      if (!data.data || data.data.length === 0) {
        const errorMessage = data.message || "Driver not found";
        alert(errorMessage);
        setQuery("");
      } else {
        setFarmerPlotList(data.data);
        setpageCount(data.total);
      }
    } catch (error) {
      console.error("Error searching machines:", error);
    }
  }


  const handleNameInputChange = (event) => {
    setQuery(event.target.value);
  };

  useEffect(() => {
    if (query.trim().length === 0) {
      FetchPlot(currentPage);
    }
  }, [query]);

  const mapStyles = {
    height: "100vh",
    width: "100%",
  };

  const handleUpload = async (plotId, files) => {
    try {
      const formData = new FormData();

      for (let i = 0; i < files.length; i++) {
        formData.append('kmlFiles', files[i]);
      }

      const response = await fetch(`${BaseAPI}/api/plot/upload/${plotId}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        console.error('Non-JSON response:', response.statusText);
        return;
      }

      const responseData = await response.json();

      if (response.ok) {
        console.log('KML files uploaded successfully');
        window.alert('Files uploaded successfully!');
        handleUpdate();
      } else {
        console.error('Error uploading KML files:', responseData.message);
      }
    } catch (error) {
      console.error('Error uploading KML files:', error);
    }
  };
  const handleDelete = (plotId, kmlFileLinks) => {
    if (kmlFileLinks && kmlFileLinks.length > 0) {
      setPlotIdToDelete(plotId);
      setDeleteConfirmationModal(true);
    }
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(`${BaseAPI}/api/plot/deleteAllKMLFiles/${plotIdToDelete}`, {
        method: "DELETE",
        headers: authHeader(),
      });

      if (response.ok) {
        console.log("All KML files deleted successfully");
        window.alert('All KML files deleted successfully');
        handleUpdate();
      } else {
        console.error("Error deleting KML files:", response.statusText);
      }

      setDeleteConfirmationModal(false);
    } catch (error) {
      console.error("Error deleting KML files:", error);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmationModal(false);
  };

  return (
    <>
      <Col className="section">
        <Col className="container-fluid">
          <Col>
            <Col sm="12 ">
              <Row className="g-2 form ">
                <Col sm="4 " className="vh-100 ">
                  <Card className="  bg-transparent border-0 ">
                    <CardBody className=" border-0 bg-transparent ">
                      <Col sm="12">
                        <Row className="g-2 form ">
                          <Col sm="6" className="p-2 shadow">
                            <h3>Total Plot</h3>
                            <span className="h3 font-weight-bold mb-0">
                              {plotCount}
                            </span>
                          </Col>
                          <Col sm="6" className="shadow p-2">
                            <h3>Total Area</h3>
                            <span className="h3 font-weight-bold mb-0">
                              {finalArea} acres
                            </span>
                          </Col>
                          <Col sm="12">
                            <Row>
                              <Col sm="12" className="p-3">
                                <h3>
                                  {farmer.firstName} {farmer.lastName}'s plot
                                  lists{" "}
                                </h3>
                              </Col>
                              <Col sm="8" className="">
                                {" "}
                                <Input
                                  id="example-text-input"
                                  placeholder="Enter at least 3 character to search"
                                  type="text"
                                  value={query}
                                  onChange={handleNameInputChange}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      filterBySearch(query);
                                    }
                                  }}
                                />
                              </Col>

                              <Col sm="1">
                                <Link to={"/plot-register/" + farmerId}>
                                  <img
                                    src={addPlotIcon}
                                    alt="Add Plot"
                                    style={{ height: '34px', width: '34px' }}
                                    title="Add Plot"
                                  />
                                </Link>
                              </Col>
                              
                              <Col sm="1" className="ms-2">
                              <img
                                  src={viewPlotIcon}
                                  alt="View Plots"
                                  style={{ height: '38px', width: '34px' }}
                                  onClick={handleViewAllPlots}
                                  title="View Plots"
                                />
                              </Col>

                            </Row>

                          </Col>
                          <Col sm="12" className="p-2 mt-3">
                            <Table id="table-to-xls" bordered responsive>
                              <thead className="thead-light">
                                <tr>
                                  <th>Plot Id</th>
                                  <th>Latitude,Longitude</th>
                                  <th>Area</th>
                                  <th>Shape</th>
                                  <th>Action</th>
                                  <th>File</th>
                                </tr>
                              </thead>
                              {farmerPlotList && Array.isArray(farmerPlotList) && farmerPlotList.map((item, index) => (
                                <tbody key={index}>
                                  <tr
                                    onClick={() => handleTableRowClick(item, false)}>
                                    <td>{item.plotId}</td>
                                    <td>
                                      {item.latitude}, {item.long}
                                    </td>
                                    <td>{item.areaOfPlot} acre</td>
                                    <td className="ps-4">
                                      <FontAwesomeIcon
                                        icon={faMapMarkerAlt}
                                        className="icon-btn"
                                        onClick={() =>
                                          handleTableRowClick(item, true)
                                        }
                                        style={
                                          item.kmlFileLinks &&
                                            item.kmlFileLinks.length > 0
                                            ? { cursor: "pointer" }
                                            : {
                                              cursor: "not-allowed",
                                              color: "#d3d3d3",
                                            }
                                        }
                                        disabled={
                                          !item.kmlFileLinks ||
                                          item.kmlFileLinks.length === 0
                                        }
                                      />
                                    </td>
                                    <td>
                                      <div style={{ display: "inline-block" }}>
                                        <PlotView
                                          props={item}
                                          farmerId={farmer.farmerId}
                                          handleUpdate={handleUpdate}
                                          plotCountUpdate={plotCountUpdate}
                                        />
                                      </div>
                                      <div style={{ display: "inline-block", borderLeft: "1px solid black", height: "22px", marginLeft: "2px", marginRight: "6px", marginTop: "-6px" }}></div>
                                      <div style={{ display: "inline-block" }}>
                                        <PlotEdit
                                          props={item}
                                          handleUpdate={handleUpdate}
                                        />
                                      </div>
                                    </td>

                                    <td className="d-flex align-items-center" >
                                      <label
                                        htmlFor={`fileInput-${item._id}`}
                                        className="icon-btn"
                                      >
                                        <FontAwesomeIcon icon={faUpload} />
                                        <input
                                          type="file"
                                          id={`fileInput-${item._id}`}
                                          style={{ display: "none" }}
                                          multiple
                                          onChange={(e) =>
                                            handleUpload(
                                              item._id,
                                              e.target.files
                                            )
                                          }
                                        />
                                      </label>
                                      &nbsp;&nbsp;
                                      <p style={{ display: "inline-block", borderLeft: " 1px solid black", height: "22px", marginLeft: "2px", marginRight: "8px", marginTop: "16px" }}></p>
                                      <FontAwesomeIcon
                                        icon={faTrash}
                                        className="icon-btn"
                                        onClick={() => handleDelete(item._id, item.kmlFileLinks)}
                                        style={
                                          item.kmlFileLinks &&
                                            item.kmlFileLinks.length > 0
                                            ? { cursor: "pointer" }
                                            : {
                                              cursor: "not-allowed",
                                              color: "#d3d3d3",
                                            }
                                        }
                                        disabled={
                                          !item.kmlFileLinks ||
                                          item.kmlFileLinks.length === 0
                                        }
                                      />
                                    </td>
                                  </tr>
                                </tbody>
                              ))}
                            </Table>
                            <ReactPaginate
                              previousLabel={"< previous"}
                              nextLabel={"next >"}
                              breakLabel={"..."}
                              pageCount={nPages}
                              marginPagesDisplayed={2}
                              pageRangeDisplayed={3}
                              onPageChange={handlePageClick}
                              containerClassName={
                                "pagination justify-content-center"
                              }
                              pageClassName={"page-item"}
                              pageLinkClassName={"page-link"}
                              previousClassName={"page-item"}
                              previousLinkClassName={"page-link"}
                              nextClassName={"page-item"}
                              nextLinkClassName={"page-link"}
                              breakClassName={"page-item"}
                              breakLinkClassName={"page-link"}
                              activeClassName={"active"}
                            />
                          </Col>
                        </Row>
                      </Col>
                    </CardBody>
                  </Card>
                </Col>
                <Col sm="8" className="mt-4">
                  <Row className="g-2 form">
                    <Col sm="12" className="">
                      <GoogleMap
                        mapContainerStyle={mapStyles}
                        zoom={5}
                        center={{ lat: 24.661994, lng: 77.58655 }}
                        onLoad={(map) => setMap(map)}
                      >
                        {farmerPlotList.map((item) => (
                          <React.Fragment key={item.plotId}>
                            {kmlFiles[item.plotId] &&
                              kmlFiles[item.plotId].length > 0 &&
                              kmlFiles[item.plotId].map(
                                (kmlLink, kmlIndex) => (
                                  <KmlLayer
                                    key={kmlIndex}
                                    url={kmlLink}
                                    options={{ preserveViewport: true }}
                                  />
                                )
                              )}
                          </React.Fragment>
                        ))}
                      </GoogleMap>
                    </Col>
                  </Row>
                </Col>

                <Modal show={deleteConfirmationModal} onHide={cancelDelete}>
                  <Modal.Header closeButton>
                    <Modal.Title>Confirm Deletion</Modal.Title>
                  </Modal.Header>
                  <Modal.Body>
                    Are you sure you want to delete this plot's All KML files?
                  </Modal.Body>
                  <Modal.Footer>
                    <Button variant="success" onClick={cancelDelete}>
                      Cancel
                    </Button>
                    <Button variant="danger" onClick={confirmDelete}>
                      Delete
                    </Button>
                  </Modal.Footer>
                </Modal>
              </Row>
            </Col>
          </Col>
        </Col>
      </Col>
    </>
  );
};

export default BingMap;