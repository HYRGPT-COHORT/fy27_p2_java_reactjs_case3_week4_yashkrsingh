import react from 'react';
import axios from 'axios';

const ISSUE_BASE_URL = "http://localhost:9092/api/issues";

const getIssueById = async (issueId) => {
    try {
        const response = await axios.get(`${ISSUE_BASE_URL}/${issueId}`);
        console.log("Fetched issue successfully:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching issue:", error);
        throw error;
    }
};

const updateIssue = async (issueId, issue) => {
    try {
        const response = await axios.put(`${ISSUE_BASE_URL}/${issueId}`, issue);
        console.log("Issue updated successfully:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error updating issue:", error);
        throw error;
    }
};

const getIssuesByAssignee = async (assigneeId) => {
    try {
        const response = await axios.get(`${ISSUE_BASE_URL}/assignee/${assigneeId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching issues for assignee:", error);
        throw error;
    }
};

const createIssue = async (issue) => {
    try {
        const response = await axios.post(`${ISSUE_BASE_URL}`, issue);
        console.log("Issue created successfully:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error creating issue:", error);
        throw error;
    }
};

export { getIssueById, updateIssue, getIssuesByAssignee, createIssue };