
import React, { useEffect, useState, useRef } from "react";
import { Card, Container, Row, Col } from "reactstrap";
import Sidebar from "../../components/Sidebar";
import Spinner from "../../components/Spinner";
import Header from "../../components/Header";
import authHeader from "../../services/auth-header";
import { GoogleMap, Marker, InfoWindowF, KmlLayer } from '@react-google-maps/api';

const BingMap = () => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [plot, setPlot] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [kmlFiles, setKmlFiles] = useState({});
  const mapRef = useRef(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`${BaseAPI}/api/plot/`, {
      method: "GET",
      headers: authHeader(),
    }).then((response) => response.json())
      .then((data) => {
        const tempPlot = data.map(plot => ({
          ...plot,
          kmlFileLinks: plot.kmlFileLinks || []
        }));
        const tempKmlFiles = tempPlot.reduce((acc, plot) => {
          acc[plot.plotId] = plot.kmlFileLinks;
          return acc;
        }, {});

        setPlot(tempPlot);
        setKmlFiles(tempKmlFiles);
        setLoading(false);
      }).catch((error) => {
        console.error('Error fetching plot data:', error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`${BaseAPI}/api/cluster/`, {
      method: "GET",
      headers: authHeader(),
    }).then((response) => response.json())
      .then((clusters) => {
        setClusters(clusters);
        setLoading(false);
      }).catch((error) => {
        console.error('Error fetching cluster data:', error);
        setLoading(false);
      });
  }, []);

  const mapStyles = {
    height: "100vh",
    width: "100%"
  };

  return (
    <Col lg="12">
      <Container fluid>
        <Row>
          <Col lg="2" className="bg-white">
            <Sidebar />
          </Col>
          <Col lg="10">
            <Header />
            <Row>
              <Col xs="12">
                <Card className="rounded-0 p-0">
                  <Col className="m-2">
                    <Row>
                      <Col className="vh-100">
                        <GoogleMap
                          mapContainerStyle={mapStyles}
                          zoom={5}
                          center={{ lat: 20.5937, lng: 78.9629 }}
                          onLoad={(map) => mapRef.current = map}
                          options={{
                            draggable: true,
                            disableDefaultUI: true,
                            zoomControl: true
                          }}
                        >
                          {plot.map((item, index) => (
                            item.latitude && item.long && <React.Fragment key={index}>
                              <Marker position={{ lat: item.latitude, lng: item.long }} 
                              onClick={() => setSelectedMarker(item)}/>
                              {item.kmlFileLinks.map((kmlLink, kmlIndex) => (
                                <KmlLayer key={kmlIndex} url={kmlLink} options={{ preserveViewport: true }} />
                              ))}
                            </React.Fragment>
                          ))}
                          {clusters.map(cluster => (
                            <Marker
                              key={cluster._id}
                              position={{ lat: parseFloat(cluster.latitude), lng: parseFloat(cluster.longitude) }}
                              onClick={() => setSelectedMarker(cluster)}
                              icon={{
                                path: window.google.maps.SymbolPath.CIRCLE,
                                scale: 8,
                                fillColor: '#FFA500',
                                fillOpacity: 1,
                                strokeWeight: 0
                              }}
                            />
                          ))}
                          {selectedMarker && (
                            <InfoWindowF
                              position={{
                                lat: parseFloat(selectedMarker.latitude),
                                lng: parseFloat(selectedMarker.long || selectedMarker.longitude)
                              }}
                              onCloseClick={() => setSelectedMarker(null)}
                            >
                              <div>
                                {selectedMarker.clusterCode ? (
                                  <>
                                    <p>Cluster ID: {selectedMarker.clusterCode}</p>
                                    <p>Cluster Manager: {selectedMarker.clusterManager}</p>
                                  </>
                                ) : (
                                  <>
                                    <p>Plot ID: {selectedMarker.plotId}</p>
                                    <p>Area: {selectedMarker.areaOfPlot}</p>
                                  </>
                                )}
                              </div>
                            </InfoWindowF>
                          )}
                        </GoogleMap>
                      </Col>
                    </Row>
                  </Col>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>
      {loading && <Spinner />}
    </Col>
  );
};

export default BingMap;
