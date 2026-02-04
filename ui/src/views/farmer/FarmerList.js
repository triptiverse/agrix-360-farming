import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Table,
  Container,
  Row,
  Col,
  CardBody,
  Input,
} from "reactstrap";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import authHeader from "../../services/auth-header";
// import ReactHtmlTableToExcel from "react-html-table-to-excel";
import ReactPaginate from "react-paginate";
import FarmerView from "./FarmerView";
import FarmerEdit from "./FarmerEdit";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileLines, faPencilAlt, faPlus, faTrash, faRobot } from "@fortawesome/free-solid-svg-icons";
import { Modal, ModalHeader, ModalBody, ModalFooter, Alert, Spinner } from "reactstrap";


const FarmerList = () => {
  const history = useNavigate();
  const [farmerDataList, setFarmerDataList] = useState([]);
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
   const [currentPage, setCurrentPage] = useState(1);
  const [pageCount, setpageCount] = useState(1);
  const [livePage, setLivePage] = useState("");
  const [nameQuery, setNameQuery] = useState("");
  const [farmerIdQuery, setFarmerIdQuery] = useState("");
  const [cluster, setCluster] = useState([]);
  const [selectedCluster, setSelectedCluster] = useState({
    _id: "",
    clusterCode: ""
  });
  const [cropTypeList, setCropTypeList] = useState([]);
  const [plotData, setPlotData] = useState("");
  const [automationModal, setAutomationModal] = useState(false);
  const [automationLoading, setAutomationLoading] = useState(false);
  const [automationResults, setAutomationResults] = useState(null);
  const [automationError, setAutomationError] = useState(null);
  const [overwriteMode, setOverwriteMode] = useState(false);
  const [dryRunMode, setDryRunMode] = useState(true);
  const [selectedClusterForAutomation, setSelectedClusterForAutomation] = useState("");

  let size = 10;
  // let currentPage = 1;


  useEffect(() => {
    const token = localStorage.getItem('user');
    if (!token) {
      console.log('Redirecting to login page');
      history('/');
    }
  });


  //list of farmer for 1st page
  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch(`${BaseAPI}/api/farmer/page/?page=${currentPage}&size=${size}`, {
        method: "GET",
        headers: authHeader(),
      });
      const data = await response.json();
      setFarmerDataList(data.farmer);
      setpageCount(data.total);
    };

    fetchData();
  }, [size, currentPage]);

  //list of farmer in accordance with current page and size
  const FetchFarmer = (currentPage) => {
    fetch(`${BaseAPI}/api/farmer/page/?page=${currentPage}&size=${size}`, {
      method: "GET",
      headers: authHeader(),
    }).then((listOfMachine) => {
      listOfMachine.json().then((datalist) => {
        const activeFarmers = datalist.farmer.filter(farmer => farmer.status === 'active');
        const noStatusPlots = datalist.farmer.filter(farmer => !farmer.status);
        const combinedPlots = [...activeFarmers, ...noStatusPlots];
        setFarmerDataList(combinedPlots);
        setpageCount(datalist.total);
      });
    });
  };

  useEffect(() => {
    const fetchPlotCounts = async () => {
      const plotCounts = {};
      await Promise.all(
        farmerDataList.map(async (farmer) => {
          const plotResponse = await fetch(
            `${BaseAPI}/api/plot/plotcount/${farmer._id}`,
            {
              method: "GET",
              headers: authHeader(),
            }
          );
          const plotData = await plotResponse.json();
          const activePlots = plotData.plotList.filter(
            (plot) => plot.status === "active" || !plot.status
          );
          const activePlotsCount = activePlots.length;
          plotCounts[farmer._id] = activePlotsCount;
        })
      );
      setPlotData(plotCounts);
    };

    fetchPlotCounts();
  }, [farmerDataList]);



  const FetchFarmerByClusterId = (clusterCode, currentPage) => {
    if (clusterCode === "All" || clusterCode === "") {
      setSelectedCluster({ clusterCode: "" });
      fetch(`${BaseAPI}/api/farmer/page/?page=${currentPage}&size=${size}`, {
        method: "GET",
        headers: authHeader(),
      }).then((listOfMachine) => {
        listOfMachine.json().then((dataList) => {
          const activeFarmers = dataList.farmer.filter(farmer => farmer.status === 'active' || !farmer.status);
          setFarmerDataList(activeFarmers);
          setpageCount(dataList.total);
        });
      });
    } else {
      setSelectedCluster({ clusterCode });
      const clusterCodeForAPI = clusterCode;
      fetch(`${BaseAPI}/api/farmer/farmerSearch/data?firstName=${nameQuery}&clusterId=${clusterCodeForAPI}&page=${currentPage}&size=${size}`, {
        method: "GET",
        headers: authHeader(),
      }).then((listOfMachine) => {
        listOfMachine.json().then((datalist) => {
          const activeFarmers = datalist.data.filter(farmer => farmer.status === 'active' || !farmer.status);
          setFarmerDataList(activeFarmers);
          setpageCount(datalist.total);
        });
      });
    }
  };

  useEffect(() => {
    FetchFarmerByClusterId(selectedCluster.clusterCode, currentPage);
  }, [selectedCluster.clusterCode]);

  //function for updating pagination
  const handleUpdate = (cluster, livePage) => {
    FetchFarmer(livePage);
    setCluster(cluster);
  };

  //function for handling page click
  const handlePageClick = (data) => {
    let newPage = data.selected + 1;
    localStorage.setItem("page", JSON.stringify(newPage));
    // currentPage = newPage;
    setCurrentPage(newPage);
    setLivePage(newPage);
    if ((nameQuery.trim().length === 0) && (farmerIdQuery.trim().length === 0) && (!selectedCluster.clusterCode || selectedCluster.clusterCode === "All" || selectedCluster.clusterCode === "")) {
      FetchFarmer(newPage);
    } else if (selectedCluster.clusterCode) {
      FetchFarmerByClusterId(selectedCluster.clusterCode, newPage);
    } else {
      filterBySearch();
    }
  };

  //counting the number of page
  const nPages = Math.ceil(pageCount / size);

  const handleNameInputChange = (event) => {
    setNameQuery(event.target.value);
  };

  const handleFarmerIdInputChange = (event) => {
    setFarmerIdQuery(event.target.value);
  };

  useEffect(() => {
    if (nameQuery === "" && farmerIdQuery === "") {
      console.log("hsdhbhd",currentPage);
      FetchFarmer(currentPage);
    }
  }, [nameQuery, farmerIdQuery]);

  // function for search filter by first name
  const filterBySearch = async () => {
    const clusterID = selectedCluster.clusterCode
    if (!nameQuery.trim() && !farmerIdQuery.trim()) {
      FetchFarmer(currentPage);
      alert('Enter farmer')
      return;
    }

    try {
      const res = await fetch(
        `${BaseAPI}/api/farmer/farmerSearch/data?firstName=${nameQuery}&farmerId=${farmerIdQuery}&clusterId=${clusterID}&page=${currentPage}&size=${size}`,
        {
          method: "GET",
          headers: authHeader(),
        }
      );

      const data = await res.json();
      if (!data.data || data.data.length === 0) {
        const errorMessage = data.message || "Farmer not found";
        alert(errorMessage);
        setNameQuery("");
        setFarmerIdQuery("");
        return;
      }
      setFarmerDataList(data.data);
      setpageCount(data.total);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };


  //hooks call for croptype dropdown
  useEffect(() => {
    fetch(`${BaseAPI}/api/croptype`, {
      method: "GET",
      headers: authHeader()
    }).then((cropLists) => {
      cropLists.json().then((data) => {
        setCropTypeList(data)
      });
    });
  }, []);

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

  // Toggle automation modal
  const toggleAutomationModal = () => {
    setAutomationModal(!automationModal);
    setAutomationResults(null);
    setAutomationError(null);
    setDryRunMode(true); // Default to dry run
    setOverwriteMode(false);
    setSelectedClusterForAutomation("");
  };

  // Run plot automation
  const runAutomation = async () => {
    setAutomationLoading(true);
    setAutomationResults(null);
    setAutomationError(null);

    try {
      const params = new URLSearchParams();
      if (dryRunMode) params.append('dryRun', 'true');
      if (overwriteMode) params.append('overwrite', 'true');
      if (selectedClusterForAutomation && selectedClusterForAutomation !== "All") {
        params.append('clusterId', selectedClusterForAutomation);
      }

      const url = `${BaseAPI}/api/farmer/automate-plots${params.toString() ? '?' + params.toString() : ''}`;
      
      const response = await fetch(url, {
        method: "POST",
        headers: authHeader(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Automation failed');
      }

      setAutomationResults(data);
      
      // If not dry run, refresh the farmer list
      if (!dryRunMode) {
        FetchFarmer(currentPage);
        // Refresh plot counts
        setTimeout(() => {
          const fetchPlotCounts = async () => {
            const plotCounts = {};
            await Promise.all(
              farmerDataList.map(async (farmer) => {
                const plotResponse = await fetch(
                  `${BaseAPI}/api/plot/plotcount/${farmer._id}`,
                  {
                    method: "GET",
                    headers: authHeader(),
                  }
                );
                const plotData = await plotResponse.json();
                const activePlots = plotData.plotList.filter(
                  (plot) => plot.status === "active" || !plot.status
                );
                const activePlotsCount = activePlots.length;
                plotCounts[farmer._id] = activePlotsCount;
              })
            );
            setPlotData(plotCounts);
          };
          fetchPlotCounts();
        }, 1000);
      }
    } catch (error) {
      console.error("Automation error:", error);
      setAutomationError(error.message || "An error occurred during automation");
    } finally {
      setAutomationLoading(false);
    }
  };

  return (
    <>
      <Col lg="12">
        <Container fluid lg="12">
          <Col lg="12">
            <Row>
              {/* Sidebar */}
              <Col className="start-end bg-white" lg="2">
                <Sidebar />
              </Col>

              {/* Header */}
              <Col className="end-start" lg="10">
                <Header />

                {/* Body */}
                <Col sm="12">
                  <Row>
                    <Col sm="12">
                      <Card className=" rounded-0 p-4">
                        <Col sm="12">
                          <Row>
                            <Col sm="2">
                              <h3>
                                <b>Farmer</b>
                              </h3>
                            </Col>
                            <Col sm="2">

                              <Input type="select"
                                value={selectedCluster.clusterCode === "" ? "All" : selectedCluster.clusterCode}
                                onChange={(e) => {
                                  const selectedValue = e.target.value;
                                  const page = 1;
                                  if (selectedValue !== selectedCluster.clusterCode) {
                                    setSelectedCluster({ clusterCode: selectedValue });

                                    const page = 1;
                                    if (selectedValue === "All") {
                                      FetchFarmer(page);
                                    } else {
                                      FetchFarmerByClusterId(selectedValue, page);
                                    }
                                  }
                                }}>
                                <option value="" disabled>Select Cluster</option>
                                <option value="All">All</option>
                                {cluster.map((List, index) => {
                                  return (
                                    <option key={index}
                                      value={List.clusterCode} >
                                      {List.clusterCode}
                                    </option>
                                  );
                                })}
                              </Input>

                            </Col>
                            <Col sm="2">
                            <Input
                                          placeholder="Search by FarmerId"
                                          type="text"
                                          value={farmerIdQuery}
                                          onChange={handleFarmerIdInputChange}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              e.preventDefault();
                                              filterBySearch();
                                            }
                                          }}
                                        ></Input>
                            </Col>
                            <Col sm="6">
                              <Col sm="12">
                                <Row>
                                  <Col sm="7">
                                    <Row>
                                      <Col sm="10">
                                        <Input
                                          placeholder="Search by name"
                                          type="text"
                                          value={nameQuery}
                                          onChange={handleNameInputChange}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              e.preventDefault();
                                              filterBySearch();
                                            }
                                          }}
                                        ></Input>
                                        {/* <div className="clear-btn" onClick={clearInput}>
                                           X
                                          </div> */}
                                      </Col>
                                    </Row>
                                  </Col>
                                  {/* <Col sm="4"> */}
                                  {/* <Input
                                      placeholder="Search by clusterID"
                                      type="text"
                                      value={clusterIdQuery}
                                      onChange={(e) => {
                                        setClusterIdQuery(e.target.value);
                                        filterByClusterId(e.target.value);
                                      }}
                                    ></Input> */}
                                  {/* </Col> */}
                                  <Col sm="1">
                                    <Link
                                      to={"/farmer-register"}
                                      className="p-0"
                                    >
                                      <Button color="success">Add</Button>
                                    </Link>
                                  </Col>
                                  <Col sm="2">
                                    <Button 
                                      color="primary" 
                                      onClick={toggleAutomationModal}
                                      style={{ marginLeft: "10px" }}
                                    >
                                      <FontAwesomeIcon icon={faRobot} /> Automate Plots
                                    </Button>
                                  </Col>
                                  <Col sm="1">&nbsp;</Col>
                                  {/* <Col sm="1">
                                    <ReactHtmlTableToExcel
                                      id="test-table-xls-button"
                                      className="download-table-xls-button btn btn-success mb-3"
                                      table="table-to-xls"
                                      filename="tablexls"
                                      sheet="tablexls"
                                      buttonText="Export"
                                    />
                                  </Col> */}
                                </Row>
                              </Col>
                            </Col>
                          </Row>
                        </Col>

                        <CardBody >
                          {farmerDataList.length === 0 ? (
                            <div>No farmers found</div>
                          ) : (
                            <Table
                              className="align-items-center table-flush"
                              id="table-to-xls"
                              responsive
                            >
                              <thead>
                                <tr>
                                  <th> Farmer Id</th>
                                  <th> Farmer Name</th>
                                  <th> Alias </th>
                                  <th>Contact</th>
                                  <th> Owner Type</th>
                                  <th>Cluster ID</th>
                                  <th>Action</th>
                                  <th className="ps-5"> Plot </th>
                                </tr>
                              </thead>
                              {farmerDataList && Array.isArray(farmerDataList) && farmerDataList
                                .map((item) => (
                                  <tbody>
                                    <tr>
                                      <td>{item.farmerId}</td>
                                      <td style={{ color: "green" }}>
                                        <strong>{item.firstName} {item.lastName} </strong>
                                      </td>
                                      <td>{item.alias}</td>
                                      <td>{item.contact}</td>
                                      <td>{item.ownerType}</td>
                                      <td>{item.clusterId}</td>
                                      <td>
                                        <div style={{ display: 'inline-block' }}>
                                          <FarmerView
                                            props={item}
                                            handleUpdate={handleUpdate}
                                            cropName={cropTypeList}
                                          />{" "}
                                        </div>&nbsp;&nbsp;&nbsp;&nbsp;
                                        <div style={{ display: 'inline-block' }}>
                                          <FarmerEdit
                                            props={item}
                                            handleUpdate={handleUpdate}
                                            cluster={cluster}
                                            cropTypeList={cropTypeList}
                                            livePage={livePage}
                                          />
                                        </div>
                                      </td>
                                      <td className="ps-4">
                                        <Link
                                          to={"/plot-register/" + item._id}
                                          className="sidebar-text"
                                          style={{
                                            color: "green",
                                            fontSize: "13px",
                                            textDecoration: "none",
                                          }}
                                        > &nbsp; &nbsp;
                                          <FontAwesomeIcon
                                            icon={faPlus}
                                            style={{
                                              color: "green",
                                              fontSize: "13px",
                                            }}
                                          />
                                          &nbsp;&nbsp;|&nbsp;&nbsp;
                                        </Link>
                                        {plotData[item._id] > 0 ? (
                                          <Link
                                            to={"/plot/" + item._id}
                                            className="sidebar-text"
                                            style={{
                                              color: "green",
                                              fontSize: "13px",
                                              textDecoration: "none",
                                              display: "inline-block",
                                              position: "relative",
                                            }}
                                            target="_blank"
                                          >
                                            <FontAwesomeIcon
                                              icon={faFileLines}
                                              style={{
                                                color: "green",
                                                fontSize: "17px",
                                                position: "relative",
                                              }}
                                            />
                                            {/* Badge */}
                                            <span
                                              style={{
                                                backgroundColor: "red",
                                                color: "white",
                                                borderRadius: "50%",
                                                padding: "2px 6px",
                                                fontSize: "10px",
                                                position: "absolute",
                                                bottom: "12px",
                                                left: "150%",
                                                transform: "translateX(-50%)",
                                              }}
                                            >
                                              {plotData[item._id]}
                                            </span>
                                          </Link>
                                        ) : (
                                          <div
                                            style={{
                                              display: "inline-block",
                                              position: "relative",
                                              opacity: "0.5", // Setting opacity to 0.5 to visually indicate it's disabled
                                            }}
                                          >
                                            <FontAwesomeIcon
                                              icon={faFileLines}
                                              style={{
                                                color: "lightgrey",
                                                fontSize: "17px",
                                                position: "relative",
                                              }}
                                            />
                                            {/* Disabled Badge */}
                                            <span
                                              style={{
                                                backgroundColor: "lightgrey",
                                                color: "white",
                                                borderRadius: "50%",
                                                padding: "2px 6px",
                                                fontSize: "10px",
                                                position: "absolute",
                                                bottom: "12px",
                                                left: "150%",
                                                transform: "translateX(-50%)",
                                              }}
                                            >
                                              {plotData[item._id]}
                                            </span>
                                          </div>
                                        )}
                                      </td>
                                    </tr>
                                  </tbody>
                                ))}
                            </Table>
                          )}
                          <br />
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
                        </CardBody>

                      </Card>
                    </Col>
                  </Row>
                </Col>
              </Col>
            </Row>
          </Col>
        </Container>
      </Col>

      {/* Automation Modal */}
      <Modal isOpen={automationModal} toggle={toggleAutomationModal} size="lg">
        <ModalHeader toggle={toggleAutomationModal}>
          <FontAwesomeIcon icon={faRobot} /> Automate Plots with Farmer Details
        </ModalHeader>
        <ModalBody>
          {automationError && (
            <Alert color="danger" className="mb-3">
              <strong>Error:</strong> {automationError}
            </Alert>
          )}

          {automationResults && (
            <Alert color={dryRunMode ? "info" : "success"} className="mb-3">
              <strong>{automationResults.message}</strong>
              <div className="mt-2">
                <small>
                  Mode: <strong>{automationResults.mode}</strong>
                </small>
              </div>
            </Alert>
          )}

          {!automationResults && (
            <>
              <div className="mb-3">
                <label className="form-check-label">
                  <input
                    type="checkbox"
                    className="form-check-input me-2"
                    checked={dryRunMode}
                    onChange={(e) => setDryRunMode(e.target.checked)}
                  />
                  <strong>Dry Run Mode</strong> (Preview changes without applying)
                </label>
                <small className="d-block text-muted ms-4 mt-1">
                  Recommended: Run in dry run mode first to preview changes
                </small>
              </div>

              <div className="mb-3">
                <label className="form-check-label">
                  <input
                    type="checkbox"
                    className="form-check-input me-2"
                    checked={overwriteMode}
                    onChange={(e) => setOverwriteMode(e.target.checked)}
                  />
                  <strong>Overwrite Mode</strong> (Update existing plot data)
                </label>
                <small className="d-block text-muted ms-4 mt-1">
                  If unchecked, only fills missing fields. If checked, overwrites existing data.
                </small>
              </div>

              <div className="mb-3">
                <label htmlFor="clusterSelect" className="form-label">
                  <strong>Filter by Cluster (Optional)</strong>
                </label>
                <Input
                  type="select"
                  id="clusterSelect"
                  value={selectedClusterForAutomation}
                  onChange={(e) => setSelectedClusterForAutomation(e.target.value)}
                >
                  <option value="All">All Clusters</option>
                  {cluster.map((clusterItem, index) => (
                    <option key={index} value={clusterItem.clusterCode}>
                      {clusterItem.clusterCode}
                    </option>
                  ))}
                </Input>
                <small className="d-block text-muted mt-1">
                  Leave as "All Clusters" to process all farmers
                </small>
              </div>
            </>
          )}

          {automationResults && (
            <div className="mt-3">
              <h5>Summary</h5>
              <Table bordered size="sm">
                <tbody>
                  <tr>
                    <td><strong>Total Farmers Processed</strong></td>
                    <td>{automationResults.summary.totalFarmers}</td>
                  </tr>
                  <tr>
                    <td><strong>Plots Created</strong></td>
                    <td className="text-success">{automationResults.summary.plotsCreated}</td>
                  </tr>
                  <tr>
                    <td><strong>Plots Updated</strong></td>
                    <td className="text-info">{automationResults.summary.plotsUpdated}</td>
                  </tr>
                  <tr>
                    <td><strong>Plots Skipped</strong></td>
                    <td className="text-muted">{automationResults.summary.plotsSkipped}</td>
                  </tr>
                  {automationResults.summary.errorsCount > 0 && (
                    <tr>
                      <td><strong>Errors</strong></td>
                      <td className="text-danger">{automationResults.summary.errorsCount}</td>
                    </tr>
                  )}
                </tbody>
              </Table>

              {automationResults.errors && automationResults.errors.length > 0 && (
                <div className="mt-3">
                  <h6 className="text-danger">Errors:</h6>
                  <ul className="list-unstyled">
                    {automationResults.errors.map((error, index) => (
                      <li key={index} className="text-danger small">
                        {error.farmerId}: {error.error}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {automationResults.details && automationResults.details.length > 0 && (
                <div className="mt-3">
                  <h6>Recent Actions:</h6>
                  <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                    <Table bordered size="sm">
                      <thead>
                        <tr>
                          <th>Farmer</th>
                          <th>Plot ID</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {automationResults.details.slice(0, 10).map((detail, index) => (
                          <tr key={index}>
                            <td>{detail.farmerName}</td>
                            <td>{detail.plotId || "N/A"}</td>
                            <td>
                              <span
                                className={`badge ${
                                  detail.action === "created"
                                    ? "bg-success"
                                    : detail.action === "updated"
                                    ? "bg-info"
                                    : "bg-secondary"
                                }`}
                              >
                                {detail.action}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                    {automationResults.details.length > 10 && (
                      <small className="text-muted">
                        Showing first 10 of {automationResults.details.length} actions
                      </small>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {automationLoading && (
            <div className="text-center py-3">
              <Spinner color="primary" />
              <p className="mt-2">Processing automation... Please wait.</p>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          {!automationResults && (
            <Button
              color="primary"
              onClick={runAutomation}
              disabled={automationLoading}
            >
              {dryRunMode ? "Preview Changes" : "Run Automation"}
            </Button>
          )}
          {automationResults && dryRunMode && (
            <Button
              color="success"
              onClick={() => {
                setDryRunMode(false);
                runAutomation();
              }}
              disabled={automationLoading}
            >
              Apply Changes
            </Button>
          )}
          <Button color="secondary" onClick={toggleAutomationModal}>
            {automationResults ? "Close" : "Cancel"}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
};


export default FarmerList;