import db from './db.js';

async function getAllProjects() {
  try {
    const query = `
      SELECT 
        p.project_id,
        p.organization_id,
        p.title,
        p.description,
        p.location,
        p.project_date,
        o.name AS organization_name
      FROM service_projects p
      JOIN organization o ON p.organization_id = o.organization_id
      ORDER BY p.project_date ASC;
    `;
    const result = await db.query(query);
    return result.rows;
  } catch (error) {
    console.error('Error fetching projects:', error.message);
    throw error;
  }
}

async function getProjectsByOrganizationId(organizationId) {
  try {
    const query = `
      SELECT
        project_id,
        organization_id,
        title,
        description,
        location,
        project_date
      FROM service_projects
      WHERE organization_id = $1
      ORDER BY project_date ASC;
    `;
    const queryParams = [organizationId];
    const result = await db.query(query, queryParams);
    return result.rows;
  } catch (error) {
    console.error('Error fetching projects by organization ID:', error.message);
    throw error;
  }
}

async function getUpcomingProjects(numberOfProjects) {
  try {
    const query = `
      SELECT
        p.project_id,
        p.title,
        p.description,
        p.project_date,
        p.location,
        p.organization_id,
        o.name AS organization_name
      FROM service_projects p
      JOIN organization o ON p.organization_id = o.organization_id
      WHERE p.project_date >= CURRENT_DATE
      ORDER BY p.project_date ASC
      LIMIT $1;
    `;
    const queryParams = [numberOfProjects];
    const result = await db.query(query, queryParams);
    return result.rows;
  } catch (error) {
    console.error('Error fetching upcoming projects:', error.message);
    throw error;
  }
}

async function getProjectDetails(id) {
  try {
    const query = `
      SELECT
        p.project_id,
        p.title,
        p.description,
        p.project_date,
        p.location,
        p.organization_id,
        o.name AS organization_name
      FROM service_projects p
      JOIN organization o ON p.organization_id = o.organization_id
      WHERE p.project_id = $1;
    `;
    const queryParams = [id];
    const result = await db.query(query, queryParams);
    return result.rows.length > 0 ? result.rows[0] : null;
  } catch (error) {
    console.error('Error fetching project details:', error.message);
    throw error;
  }
}

async function getProjectsByCategoryId(categoryId) {
  try {
    const query = `
      SELECT
        p.project_id,
        p.organization_id,
        p.title,
        p.description,
        p.location,
        p.project_date
      FROM service_projects p
      JOIN project_categories pc ON p.project_id = pc.project_id
      WHERE pc.category_id = $1
      ORDER BY p.project_date ASC;
    `;
    const queryParams = [categoryId];
    const result = await db.query(query, queryParams);
    return result.rows;
  } catch (error) {
    console.error('Error fetching projects by category ID:', error.message);
    throw error;
  }
}

const createProject = async (title, description, location, date, organizationId) => {
  const query = `
      INSERT INTO service_projects (title, description, location, project_date, organization_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING project_id;
    `;

  const queryParams = [title, description, location, date, organizationId];
  const result = await db.query(query, queryParams);

  if (result.rows.length === 0) {
    throw new Error('Failed to create project');
  }

  if (process.env.ENABLE_SQL_LOGGING === 'true') {
    console.log('Created new project with ID:', result.rows[0].project_id);
  }

  return result.rows[0].project_id;
};

const updateProject = async (projectId, title, description, location, projectDate, organizationId) => {
  try {
    const query = `
      UPDATE service_projects
      SET
        title = $1,
        description = $2,
        location = $3,
        project_date = $4,
        organization_id = $5
      WHERE project_id = $6
      RETURNING project_id;
    `;

    const queryParams = [title, description, location, projectDate, organizationId, projectId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
      throw new Error('Service project not found');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
      console.log('Updated service project with ID:', result.rows[0].project_id);
    }

    return result.rows[0].project_id;
  } catch (error) {
    console.error('Error updating project:', error.message);
    throw error;
  }
};

async function addProjectVolunteer(projectId, userId) {
  try {
    const query = `
      INSERT INTO project_volunteers (project_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (project_id, user_id) DO NOTHING;
    `;
    await db.query(query, [projectId, userId]);
  } catch (error) {
    console.error('Error adding project volunteer:', error.message);
    throw error;
  }
}

async function removeProjectVolunteer(projectId, userId) {
  try {
    const query = `
      DELETE FROM project_volunteers
      WHERE project_id = $1 AND user_id = $2;
    `;
    await db.query(query, [projectId, userId]);
  } catch (error) {
    console.error('Error removing project volunteer:', error.message);
    throw error;
  }
}

async function isProjectVolunteer(projectId, userId) {
  try {
    const query = `
      SELECT 1
      FROM project_volunteers
      WHERE project_id = $1 AND user_id = $2;
    `;
    const result = await db.query(query, [projectId, userId]);
    return result.rowCount > 0;
  } catch (error) {
    console.error('Error checking project volunteer status:', error.message);
    throw error;
  }
}

async function getProjectsByVolunteerId(userId) {
  try {
    const query = `
      SELECT
        p.project_id,
        p.organization_id,
        p.title,
        p.description,
        p.location,
        p.project_date,
        o.name AS organization_name
      FROM service_projects p
      JOIN project_volunteers pv ON p.project_id = pv.project_id
      JOIN organization o ON p.organization_id = o.organization_id
      WHERE pv.user_id = $1
      ORDER BY p.project_date ASC;
    `;
    const result = await db.query(query, [userId]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching volunteer projects:', error.message);
    throw error;
  }
}

export {
  getAllProjects,
  getProjectsByOrganizationId,
  getUpcomingProjects,
  getProjectDetails,
  getProjectsByCategoryId,
  createProject,
  updateProject,
  addProjectVolunteer,
  removeProjectVolunteer,
  isProjectVolunteer,
  getProjectsByVolunteerId
};