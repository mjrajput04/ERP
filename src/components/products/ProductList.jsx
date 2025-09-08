import { Edit, Trash2 } from 'lucide-react';

const ProductList = ({ products, onEdit, onDelete }) => {
  if (products.length === 0) {
    return <div className="no-products">No products found</div>;
  }

  return (
    <div className="product-list-container">
      <table className="product-table">
        <thead>
          <tr>
            <th>Part ID</th>
            <th>Part Name</th>
            <th>Weight Per Piece (kg)</th>
            <th>Price Per Piece</th>
            <th>Cavity Per Box</th>
            <th>Bunch Weight (kg)</th>
            <th>Total Box</th>
            <th>Sand Weight (kg)</th>
            <th>Material Grade</th>
            <th>Product Cores</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.partId}</td>
              <td>{product.partName}</td>
              <td>{product.weightPerPiece.toFixed(3)}</td>
              <td>{product.pricePerPiece.toFixed(2)}</td>
              <td>{product.cavityPerBox}</td>
              <td>{product.bunchWeight ? product.bunchWeight.toFixed(3) : '0.000'}</td>
              <td>{product.totalBox || 0}</td>
              <td>{product.sandWeight ? product.sandWeight.toFixed(3) : '0.000'}</td>
              <td>{product.materialGrade || '-'}</td>
              <td>
                {product.productCores && product.productCores.length > 0 ? (
                  <div className="product-cores-display">
                    {product.productCores.map((core, idx) => (
                      <div key={idx} className="core-item-display">
                        <span className="core-name">{core.coreName}</span>
                        <span className="core-qty">({core.perPieceCore})</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  '-'
                )}
              </td>
              <td className="action-buttons">
                <button 
                  className="edit-btn" 
                  onClick={() => onEdit(product)}
                  aria-label="Edit product"
                >
                  <Edit size={16} />
                </button>
                <button 
                  className="delete-btn" 
                  onClick={() => onDelete(product.id)}
                  aria-label="Delete product"
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductList;