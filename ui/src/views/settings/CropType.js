import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Table,
  Row,
  Col,
  Form,
  Input,
  FormGroup,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap";
import authHeader from "../../services/auth-header";
import Swal from "sweetalert2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencilAlt, faTrash,faTimes } from "@fortawesome/free-solid-svg-icons";

const CropType = () => {
  const BaseAPI = process.env.REACT_APP_SERVER_URL;
  const [cropTypeList, setCropTypeList] = useState([]);
  const [varietyList, setVarietyList] = useState([]);
  const [cropName, setCropName] = useState("");
  const [varietyName, setVarietyName] = useState("");
  const [cropInput, setCropInput] = useState("");
  const [cropTypeId, setCropTypeId] = useState("");
  const [id, setId] = useState("");
  const [listUpdate, setlistUpdate] = useState(0);
  const [varietyListUpdate, setVarietyListUpdate] = useState(0);
  const [cropType, setCropType] = useState({
    name: "",
  });
  const [variety, setVariety] = useState({
    name: "",
    cropId: "",
  });
  const [cropVariety, setCropVariety] = useState([]);
  const [modal, setModal] = useState(false);
  const [nestedModal, setNestedModal] = useState(false);
  const [closeAll, setCloseAll] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingVariety, setIsEditingVariety] = useState(false);
  const [isSubmitDisabledCropType, setIsSubmitDisabledCropType] = useState(false);
  const [isSubmitDisabledVariety, setIsSubmitDisabledVariety] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [isAdding, setIsAdding] = useState(true); 
  const [isUpdatevariety, setIsUpdateVariety] = useState(false);
  const [isAddingvariety, setIsAddingVariety] = useState(true); 
  const toggle = () => setModal(!modal);
  const toggleNested = () => {
    setNestedModal(!nestedModal);
    setCloseAll(false);
  };
  const toggleAll = () => {
    setNestedModal(!nestedModal);
    setCloseAll(true);
  };

  // function for adding croptype
  const AddCropType = (e) => {
    e.preventDefault();
    let addcroptype = {
      name: cropName,
    };
    fetch(`${BaseAPI}/api/croptype`, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(addcroptype),
    }).then((response) => {
      if (response.status === 200) {
        Swal.fire({
          title: "Success",
          text: "Registered Successfully",
          icon: "success",
          confirmButtonText: "OK",
        });
        response.json().then((data) => {
          setCropTypeList([...cropTypeList, data]);
          setCropName("");
          setIsSubmitDisabledCropType(false);
          setIsUpdate(true);
        });
      } else if (response.status === 400) {
        response.json().then((data) => {
          Swal.fire({
            title: "Error",
            text: data.message, 
            icon: "error",
            confirmButtonText: "OK",
          });
        });
      } else {
        Swal.fire({
          title: "Error",
          text: "Failed to register crop type",
          icon: "error",
          confirmButtonText: "OK",
        });
      }
    }).catch((error) => {
      console.error("Error:", error);
      Swal.fire({
        title: "Error",
        text: "Failed to register crop type",
        icon: "error",
        confirmButtonText: "OK",
      });
    });
  };
  

  //function for adding varieties
  const AddVarieties = (e) => {
    e.preventDefault();
    let addVarieties = {
      name: varietyName,
      cropId: cropInput,
    };
    fetch(`${BaseAPI}/api/varieties`, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(addVarieties),
    }).then((data) => {
      if (data.status === 200) {
        Swal.fire({
          title: "Success",
          text: "Registered Successfully",
          icon: "success",
          confirmButtonText: "OK",
        });
      } else if (data.status === 400) {
        data.json().then((errorData) => {
          Swal.fire({
            title: "Error",
            text: errorData.message,
            icon: "error",
            confirmButtonText: "OK",
          });
        });
      }
      data.json().then((data) => {
        setVarietyList([...varietyList, data]);
        setVarietyName("");
        setCropInput(""); 
        setIsSubmitDisabledVariety(false);
        setIsUpdateVariety(true);
      });
    });
  };
  

  //hooks call for list of croptype
  useEffect(() => {
    fetch(`${BaseAPI}/api/croptype`, {
      method: "GET",
      headers: authHeader(),
    }).then((cropLists) => {
      cropLists.json().then((data) => {
        setCropTypeList(data);
      });
    });
  }, [listUpdate]);

  //function for deleting croptype
  const DeleteCropType = (e, id) => {
    fetch(`${BaseAPI}/api/croptype/${id}`, {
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
       setlistUpdate(listUpdate+1)
      });
  };


  //hooks call for list of varieties
  useEffect(() => {
    fetch(`${BaseAPI}/api/varieties`, {
      method: "GET",
      headers: authHeader(),
    }).then((varieties) => {
      varieties.json().then((data) => {
        setVarietyList(data);
        setCropVariety(data.croptype);
      });
    });
  }, [varietyListUpdate]);

  //function for deleting variety
  const DeleteVariety = (e, id) => {
    fetch(`${BaseAPI}/api/varieties/${cropTypeId}`, {
      method: "DELETE",
      headers: authHeader(),
    }).then((data) => {
      if (data.status === 200) {
        Swal.fire({
          title: "Success",
          text: "Deleted Successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
        window.location.reload();
      }
      setVarietyListUpdate(varietyListUpdate + 1);
    });
  };

  const handlePencilClick = (itemId) => {
    const selectedItem = cropTypeList.find(item => item._id === itemId);
    if (selectedItem) {
      setCropName(selectedItem.name);
      setId(itemId);
      setIsUpdate(false); 
      setIsSubmitDisabledCropType(true); 
      setIsEditing(true);
      setIsAdding(false);
    } else {
      setCropName("");
      setIsSubmitDisabledCropType(false);
      setIsEditing(false);
      setIsAdding(true);
    }
  };
  
  const handleInputClear = () => {
    if (isEditing && cropName !== "" ) {
      setIsSubmitDisabledCropType(true); 
    } else if (isAdding & !isEditing) {
      setIsSubmitDisabledCropType(false);
    } else {
      setIsSubmitDisabledCropType(false); 
    }
  };
  //function for updating value of key of  croptype
  const handleChange = (e) => {
    console.log(e.target.name);
    var key = e.target.name;
    var value = e.target.value;
    setCropType((prevState) => ({
      ...prevState,
      [key]: value,
    })); 
  };

  const handleEditIconClick = (itemId) => {
    const selectedItem = varietyList.find(item => item._id === itemId);
    if (selectedItem) {
      setVarietyName(selectedItem.name);
      setCropTypeId(selectedItem._id);
      setIsUpdateVariety(false); 
      setIsSubmitDisabledVariety(true); 
      setIsEditingVariety(true);
      setIsAddingVariety(false);
    } else {
      setVarietyName("");
      setCropInput("");
      setIsSubmitDisabledVariety(false);
      setIsEditingVariety(false);
      setIsAddingVariety(true);
    }
  };
  

  //HandleChange for Variety
  const handleChangeVariety = (e) => {
    var key = e.target.name;
    var value = e.target.value;
    setVariety((prevState) => ({
      ...prevState,
      [key]: value,
    }));
  };  

  const handleClearVariety = () => {
    if (isEditingVariety && varietyName !== "" && cropInput !=="") {
      setIsSubmitDisabledVariety(true); 
    } else if (isAddingvariety & !isEditingVariety) {
      setIsSubmitDisabledVariety(false);
    } else {
      setIsSubmitDisabledVariety(false); 
    }
  };

  //function for updating croptype
  const UpdateCropType = () => {
    fetch(`${BaseAPI}/api/croptype/${id}`, {
      method: "PUT",
      headers: authHeader(),
      body: JSON.stringify(cropType),
    }).then((data) => {
      if (data.status === 200) {
        Swal.fire({
          title: "Success",
          text: "Updated Successfully!",
          icon: "success",
          confirmButtonText: "OK",
        });
      }
      setlistUpdate(listUpdate + 1);
      setCropName("");
      setIsUpdate(true);
      setIsEditing(false);
      setIsSubmitDisabledCropType(false);
    });
  };

  //function for updating variety
  const UpdateVariety = (e) => {
    e.preventDefault();
    fetch(`${BaseAPI}/api/varieties/${cropTypeId}`, {
      method: "PUT",
      headers: authHeader(),
      body: JSON.stringify(variety),
    }).then((data) => {
      if (data.status === 200) {
              Swal.fire({
                text: "Updated Successfully!",
                icon: "success",
                confirmButtonText: "OK",
              });
            }
    })
    setVarietyListUpdate(varietyListUpdate + 1);
    setVarietyName("");
    setCropInput("");
    setIsUpdateVariety(true);
    setIsEditingVariety(false);
    setIsSubmitDisabledVariety(false);
  };

  return (
    <>
      <Col lg="12" className="p-0">
        <Col className="p-0">
          <Row className="p-0">
            <Col lg="5">
              <Card className="p-4">
                <Form onSubmit={AddCropType}>
                  <Col>
                    <Col lg="12">
                      <Row>
                        <Col lg="7">
                          <FormGroup>
                            <Input
                              placeholder="Crop Type"
                              id="example-text-input"
                              type="text"
                              name="name"
                              value={cropName}
                              required
                              onChange={(e) => {
                                setCropName(e.target.value);
                                handleChange(e);
                              }}
                              onBlur={handleInputClear}
                            />
                          </FormGroup>
                        </Col>
                        <Col lg="2">
                          <Button color="success" type="submit" disabled={isSubmitDisabledCropType || isEditing}>
                            Submit
                          </Button>
                        </Col> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                        <Col lg="2">
                          <Button color="success" onClick={UpdateCropType} disabled={isUpdate ||isAdding}>
                            Update
                          </Button>
                        </Col>
                      </Row>
                    </Col>
                  </Col>
                  <Col>
                    <Table
                      className="align-items-center table-flush"
                      id="table-to-xls"
                      responsive
                    >
                      <thead className="thead-light">
                        <tr>
                          <th> Sr. NO.</th>
                          <th> CropName</th>
                          <th> Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cropTypeList && Array.isArray(cropTypeList) && cropTypeList.map((item, index) => (
                          <>
                            <tr>
                              <td>{index + 1}</td>
                              <td>{item.name}</td>
                              <td>
                                <FontAwesomeIcon
                                 icon={faPencilAlt}
                                 className="sidebar-text"
                                 onClick={(e) => {
                                    setId(item._id);
                                    setCropType({ name: item.name });
                                    handlePencilClick(item._id);
                                    setIsSubmitDisabledCropType(true);
                                }}
                               />
                                &nbsp; | &nbsp;
                                <FontAwesomeIcon
                                  icon={faTrash}
                                  className="sidebar-text"
                                  onClick={(e) => {
                                    {
                                      DeleteCropType(e, item._id);
                                    }
                                  }}
                                 />
                              </td>
                            </tr>
                          </>
                        ))}
                      </tbody>
                    </Table>
                    <Modal
                      className="text-center"
                      isOpen={nestedModal}
                      toggle={toggleNested}
                      onClosed={closeAll ? toggle : undefined}
                    >
                      <ModalHeader>Do you want to Delete Record</ModalHeader>
                      <ModalBody className="text-center">
                        <Button
                          color="danger"
                          onClick={() => {
                            toggleAll();
                            DeleteCropType();
                          }}
                        >
                          Yes
                        </Button>
                        &nbsp; &nbsp;
                        <Button color="success" onClick={toggleNested}>
                          No
                        </Button>
                      </ModalBody>
                    </Modal>
                  </Col>
                </Form>
              </Card>
            </Col>
            <Col lg="7">
              <Card className="p-4">
                <Col>
                  <Form onSubmit={AddVarieties}>
                    <Col>
                      <Col lg="12">
                        <Row>
                          <Col lg="4">
                            <FormGroup className="row">
                              <Input
                                id="example-text-input"
                                type="select"
                                name="cropId"
                                required
                                value={cropInput}
                                onChange={(e) => {
                                  console.log('Selected crop ID:', e.target.value); 
                                  setCropInput(e.target.value);
                                  handleChangeVariety(e);
                                }}
                                onBlur={handleClearVariety}
                              >
                                <option>Select Crop</option>
                                {cropTypeList && Array.isArray(cropTypeList) && cropTypeList.map((List, index) => {
                                  return (
                                    <option key={index} value={List._id}>
                                      {List.name}
                                    </option>
                                  );
                                })}
                              </Input>
                            </FormGroup>
                          </Col>
                          <Col lg="4">
                            <FormGroup>
                              <Input
                                placeholder="Variety"
                                id="example-text-input"
                                type="text"
                                name="name"
                                value={varietyName}
                                required
                                onChange={(e) => {
                                  setVarietyName(e.target.value);
                                  handleChangeVariety(e);
                                }}
                                onBlur={handleClearVariety}
                              />
                            </FormGroup>
                          </Col>
                          <Col lg="1">
                            <Button color="success" type="submit" disabled={isSubmitDisabledVariety || isEditingVariety}>
                              Submit
                            </Button>
                          </Col>
                          <Col lg="1">&nbsp;</Col>
                          <Col lg="1">
                            <Button color="success" onClick={UpdateVariety} disabled={isUpdatevariety ||isAddingvariety}>
                              Update
                            </Button>
                          </Col>
                        </Row>
                      </Col>
                    </Col>
                    <Col>
                      <Table
                        className="align-items-center table-flush"
                        id="table-to-xls"
                        responsive
                      >
                        <thead className="thead-light">
                          <tr>
                            <th> Sr. NO.</th>
                            <th>CropType</th>
                            <th>Variety</th>
                            <th> Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {varietyList && Array.isArray(cropTypeList) && varietyList.map((item, index) => {
                             const selectedCrop = cropTypeList.find(crop => crop._id === item.cropId);
                             const cropTypeName = selectedCrop ? selectedCrop.name : '';
                            return (
                              <>
                                <tr>
                                  <td>{index + 1}</td>
                                  <td>
                                    {cropTypeName}
                                  </td>
                                  <td>{item.name}</td>
                                  <td>
                                <FontAwesomeIcon
                                 icon={faPencilAlt}
                                 className="sidebar-text"
                                 onClick={(e) => {
                                  setCropTypeId(item._id);
                                  setVariety({
                                    name: item.name,
                                  });
                                  const selectedCrop = cropTypeList.find(crop => crop._id === item.cropId);
                                  if (selectedCrop) {
                                    setCropInput(selectedCrop._id);
                                    handleChangeVariety({ target: { value: selectedCrop._id, name: "cropId" } });
                                  }
                                  setSelectedItemId(item._id);
                                  handleEditIconClick(item._id);
                                  setIsSubmitDisabledVariety(true);
                                }}
                               />
                                    &nbsp; | &nbsp;
                                     <FontAwesomeIcon
                                 icon={faTrash}
                                 className="sidebar-text"
                                 onClick={() => {
                                  setCropTypeId(item._id);
                                  toggleNested();
                                }}
                               />
                                  </td>
                                </tr>
                              </>
                            );
                          })}
                        </tbody>
                      </Table>
                      <Modal
                        className="text-center"
                        isOpen={nestedModal}
                        toggle={toggleNested}
                        onClosed={closeAll ? toggle : undefined}
                      >
                        <ModalHeader>Do you want to Delete Record</ModalHeader>
                        <ModalBody className="text-center">
                          <Button
                            color="danger"
                            onClick={() => {
                              toggleAll();
                              DeleteVariety();
                            }}
                          >
                            Yes
                          </Button>
                          &nbsp; &nbsp;
                          <Button color="success" onClick={toggleNested}>
                            No
                          </Button>
                        </ModalBody>
                      </Modal>
                    </Col>
                  </Form>
                </Col>
              </Card>
            </Col>
          </Row>
        </Col>
      </Col>
    </>
  );
};

export default CropType;
