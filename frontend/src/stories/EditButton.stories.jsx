import React from "react";
import EditButton from "../components/EditButton";

export default {
  title: "Components/EditButton",
  component: EditButton,
};

export const Default = () => <EditButton onClick={() => alert("Edit clicked")} />;
