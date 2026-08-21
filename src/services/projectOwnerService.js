import react from 'react';
import axios from 'axios';

const PROJECT_BASE_URL = "http://localhost:9091/api/projects";
const ISSUE_BASE_URL = "http://localhost:9091/api/issues";

const getAllProjects = async () => {
    try {
        const response = await axios.get(`${PROJECT_BASE_URL}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching projects:", error);
        throw error;
    }
};

const getProjectsByOwner = async (ownerId) => {
    try {
        const response = await axios.get(`${PROJECT_BASE_URL}/owner/${ownerId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching projects for owner:", error);
        throw error;
    }
};

const getProjectById = async (projectId) => {
    try {
        const response = await axios.get(`${PROJECT_BASE_URL}/${projectId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching project:", error);
        throw error;
    }
};

const createProject = async (project) => {
    try {
        const response = await axios.post(`${PROJECT_BASE_URL}`, project);
        console.log("Project created successfully:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error creating project:", error);
        throw error;
    }
};

const getIssuesByProject = async (projectId) => {
    try {
        const response = await axios.get(`${PROJECT_BASE_URL}/${projectId}/issues`);
        return response.data;
    } catch (error) {
        console.error("Error fetching issues for project:", error);
        throw error;
    }
};

export { getAllProjects, getProjectsByOwner, getProjectById, createProject, getIssuesByProject };