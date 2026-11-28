import db from './db.js';

async function getAllCategories() {
  try {
    const query = `
      SELECT category_id, category_name
      FROM categories
      ORDER BY category_name ASC;
    `;
    const result = await db.query(query);
    return result.rows;
  } catch (error) {
    console.error('Error fetching categories:', error.message);
    throw error;
  }
}

async function getCategoryById(categoryId) {
  try {
    const query = `
      SELECT category_id, category_name
      FROM categories
      WHERE category_id = $1;
    `;
    const result = await db.query(query, [categoryId]);
    return result.rows.length > 0 ? result.rows[0] : null;
  } catch (error) {
    console.error('Error fetching category by ID:', error.message);
    throw error;
  }
}

async function getCategoriesByProjectId(projectId) {
  try {
    const query = `
      SELECT c.category_id, c.category_name
      FROM categories c
      JOIN project_categories pc ON c.category_id = pc.category_id
      WHERE pc.project_id = $1
      ORDER BY c.category_name ASC;
    `;
    const result = await db.query(query, [projectId]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching categories by project ID:', error.message);
    throw error;
  }
}

const assignCategoryToProject = async (categoryId, projectId) => {
  const query = `
    INSERT INTO project_categories (category_id, project_id)
    VALUES ($1, $2);
  `;
  await db.query(query, [categoryId, projectId]);
};

const updateCategoryAssignments = async (projectId, categoryIds) => {
  const deleteQuery = `
    DELETE FROM project_categories
    WHERE project_id = $1;
  `;
  await db.query(deleteQuery, [projectId]);

  for (const categoryId of categoryIds) {
    await assignCategoryToProject(categoryId, projectId);
  }
};

const createCategory = async (categoryName) => {
  try {
    const query = `
      INSERT INTO categories (category_name)
      VALUES ($1)
      RETURNING category_id;
    `;
    const result = await db.query(query, [categoryName]);

    if (result.rows.length === 0) {
      throw new Error('Failed to create category');
    }

    return result.rows[0].category_id;
  } catch (error) {
    console.error('Error creating category:', error.message);
    throw error;
  }
};

const updateCategory = async (categoryId, categoryName) => {
  try {
    const query = `
      UPDATE categories
      SET category_name = $1
      WHERE category_id = $2
      RETURNING category_id;
    `;
    const result = await db.query(query, [categoryName, categoryId]);

    if (result.rows.length === 0) {
      throw new Error('Category not found');
    }

    return result.rows[0].category_id;
  } catch (error) {
    console.error('Error updating category:', error.message);
    throw error;
  }
};

export {
  getAllCategories,
  getCategoryById,
  getCategoriesByProjectId,
  updateCategoryAssignments,
  createCategory,
  updateCategory
};