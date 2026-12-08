window.courseMaps = [
  { id: 'systems', name: 'Systems & matrices', chapters: 'Chapters 1–3', color: '#315b9a' },
  { id: 'spaces', name: 'Vector spaces & geometry', chapters: 'Chapters 4–5', color: '#167267' },
  { id: 'transforms', name: 'Transformations & eigenvalues', chapters: 'Chapters 6–7.1', color: '#735398' }
];

const topics = {
  systems: [
    ['system', 'Linear system', 'A set of linear equations in the same unknowns. A solution satisfies every equation.', 0, 0],
    ['aug', 'Augmented matrix', 'The coefficient matrix with an extra column containing the right-hand sides.', 1, 0],
    ['ref', 'Row echelon form (REF)', 'A form with zero rows at the bottom, each leading entry to the right of the one above, and zeros below each leading entry. Gaussian elimination reaches REF for back-substitution.', 2, 0],
    ['rref', 'Reduced echelon form (RREF)', 'An echelon form in which each leading entry is 1 and is the only nonzero entry in its column. Gauss–Jordan elimination reaches this form.', 3, 0],
    ['hom', 'Homogeneous system', 'A linear system with every right-hand side equal to zero. The zero vector always solves it.', 0, 1],
    ['row', 'Elementary row operations', 'Swapping two rows, scaling a row by a nonzero number, or adding a multiple of one row to another.', 1, 1],
    ['pivot', 'Pivot & free variables', 'Pivot variables correspond to leading entries in coefficient columns. In a consistent system, free variables can be assigned arbitrary values.', 2, 1],
    ['solutions', 'Solution sets', 'The vectors satisfying a system. A contradictory row means no solution. In a consistent real system, free variables give infinitely many solutions and a pivot for every variable gives exactly one.', 3, 1],
    ['matrix', 'Matrix', 'A rectangular array of entries used to represent coefficients, data, or a linear transformation.', 0, 2],
    ['elementary', 'Elementary matrix', 'An identity matrix after one elementary row operation. Left multiplication applies that operation.', 1, 2],
    ['inverse', 'Invertible matrix', 'A square matrix with a two-sided inverse. Multiplying by the inverse gives the identity.', 2, 2],
    ['cramer', 'Cramer’s rule', 'For a square system with nonzero determinant, each solution component is a ratio. Compute the numerator after replacing the corresponding column with the right-hand side.', 3, 2],
    ['operations', 'Matrix arithmetic', 'Addition combines corresponding entries. Multiplication combines rows with columns. Transposition swaps rows and columns.', 0, 3],
    ['cofactor', 'Cofactor expansion', 'A method for computing a determinant from a row or column and its signed minors.', 1, 3],
    ['det', 'Determinant', 'A scalar defined for a square matrix. Its magnitude gives the volume scaling factor of the associated transformation.', 2, 3],
    ['markov', 'Markov chain', 'A sequence of states whose next-state probabilities depend only on the current state.', 0, 4]
  ],
  spaces: [
    ['vector', 'Vector in ℝⁿ', 'An ordered list of n real components that can be added to other vectors and scaled.', 0, 0],
    ['space', 'Vector space', 'A set equipped with addition and scalar multiplication satisfying the vector space axioms.', 1, 0],
    ['subspace', 'Subspace', 'A subset of a vector space containing zero and closed under addition and scalar multiplication.', 2, 0],
    ['span', 'Span', 'The set of all linear combinations of a given set of vectors.', 3, 0],
    ['combo', 'Linear combination', 'A sum of vectors after each vector has been multiplied by a scalar.', 0, 1],
    ['ind', 'Linear independence', 'A property of a set of vectors for which the zero combination requires all coefficients to be zero.', 1, 1],
    ['basis', 'Basis', 'A linearly independent set that spans the vector space.', 2, 1],
    ['dim', 'Dimension', 'The number of vectors in any basis of a finite-dimensional vector space.', 3, 1],
    ['dot', 'Dot product', 'The sum of products of corresponding real vector components.', 0, 2],
    ['inner', 'Inner product', 'A scalar-valued operation that generalizes the dot product and defines lengths and angles.', 1, 2],
    ['coords', 'Coordinates & change of basis', 'Coordinates are the coefficients of a vector in an ordered basis. A change of basis converts them to a different basis.', 2, 2],
    ['rank', 'Rank', 'The dimension of the column space, equal to the number of pivot columns.', 3, 2],
    ['orth', 'Orthogonality', 'Two vectors are orthogonal when their inner product is zero.', 0, 3],
    ['gs', 'Gram–Schmidt process', 'A process that subtracts components along earlier vectors to construct an orthogonal basis for the same span.', 1, 3],
    ['on', 'Orthonormal basis', 'A basis whose vectors are pairwise orthogonal and each have length one.', 2, 3],
    ['proj', 'Orthogonal projection', 'The closest point in a subspace to a given vector. The difference is perpendicular to the subspace.', 1, 4],
    ['least', 'Least squares', 'A method that minimizes the squared length of the residual when solving or fitting a linear system.', 2, 4]
  ],
  transforms: [
    ['linear', 'Linear transformation', 'A function between vector spaces that preserves vector addition and scalar multiplication.', 1, 0],
    ['rep', 'Matrix representation', 'The matrix of a linear transformation in chosen bases. Its columns store the images of the domain basis vectors in codomain coordinates.', 2, 0],
    ['similar', 'Similarity', 'Two square matrices are similar when a change of basis converts one into the other for the same linear operator.', 3, 0],
    ['kernel', 'Kernel', 'The subspace of domain vectors mapped to zero.', 0, 1],
    ['image', 'Image (range)', 'The subspace of all outputs of a linear transformation.', 0, 2],
    ['inject', 'One-to-one transformation', 'A transformation that sends distinct inputs to distinct outputs.', 1, 1],
    ['onto', 'Onto transformation', 'A transformation whose image equals its codomain.', 1, 2],
    ['operator', 'Linear operator', 'A linear transformation from a vector space to itself.', 2, 1],
    ['evalue', 'Eigenvalue', 'A scalar by which a linear operator multiplies some nonzero vector.', 2, 2],
    ['evector', 'Eigenvector', 'A nonzero vector mapped to a scalar multiple of itself by a linear operator.', 3, 2],
    ['char', 'Characteristic equation', 'The equation that sets the determinant of the matrix minus a scalar times the identity equal to zero.', 2, 3],
    ['espace', 'Eigenspace', 'For a fixed eigenvalue, the subspace consisting of zero and every eigenvector for that eigenvalue.', 3, 3]
  ]
};

const relationships = [
  ['system','aug','is encoded by'], ['aug','ref','Gaussian elimination gives'],
  ['row','ref','eliminate entries below pivots'], ['ref','rref','Gauss–Jordan elimination gives'],
  ['ref','pivot','reveals'], ['rref','solutions','makes explicit'],
  ['pivot','solutions','free variables parameterize solutions'], ['system','hom','zero right-hand side gives'],
  ['matrix','aug','gains a right-hand column'], ['row','elementary','encode as'],
  ['elementary','inverse','row-reduce [A | I] to find'], ['matrix','operations','supports'],
  ['operations','markov','matrix powers advance states'], ['cofactor','det','computes'],
  ['det','inverse','nonzero iff invertible'],
  ['inverse','cramer','guarantees rule applies'], ['inverse','solutions','gives unique solution for every b'],

  ['vector','space','ℝⁿ is an example of'], ['space','subspace','contains'],
  ['span','subspace','is a'], ['vector','combo','are combined in'],
  ['combo','span','all possible results form'], ['ind','basis','plus spanning gives a'],
  ['basis','span','its vectors generate the'], ['basis','dim','size gives'],
  ['basis','coords','gives unique'], ['rank','dim','is column-space'],
  ['dot','inner','is a real'], ['dot','orth','zero product tests'],
  ['inner','gs','supplies projection coefficients'], ['orth','gs','is enforced by'],
  ['gs','on','normalize its output to get an'], ['on','proj','simplifies computing'],
  ['proj','least','project b onto column space for best fit'],

  ['linear','rep','is encoded by'], ['rep','similar','change of basis gives'],
  ['linear','operator','same domain and codomain gives a'], ['linear','kernel','inputs sent to zero form'],
  ['linear','image','outputs form'], ['kernel','inject','equals {0} exactly when'], ['image','onto','equals codomain exactly when'],
  ['rep','operator','square in a shared basis for an'], ['operator','evalue','can have a scalar called an'],
  ['operator','evector','maps an eigenvector into its own span'], ['evalue','evector','scales its corresponding'],
  ['char','evalue','its roots are'], ['evector','espace','with zero, for one eigenvalue, form an'],
  ['evalue','espace','determines the shifted operator for the'],

  ['pivot','rank','count coefficient pivots to find'], ['hom','ind','only zero solution ⇒ independent columns'],
  ['elementary','det','det(EA) = det(E) det(A)'], ['least','system','minimizes squared residual for'],
  ['matrix','rep','represents a linear map by multiplication'], ['coords','rep','encode images of basis vectors'],
  ['coords','similar','change of basis explains'], ['hom','kernel','solution set equals the matrix map’s'],
  ['image','rank','dimension gives'], ['det','char','of the shifted matrix defines'], ['kernel','espace','of the shifted operator gives'],
  ['markov','evalue','stationary distribution is fixed at eigenvalue 1']
];

window.initialGraph = {
  nodes: Object.entries(topics).flatMap(([map, records]) =>
    records.map(([id, name, definition, column, row]) => ({
      id, map, name, definition, x: 120 + 278 * column, y: 82 + 124 * row
    }))
  ),
  edges: relationships.map(([from, to, label], index) => ({
    id: 'link-' + index, from, to, label, directed: true
  }))
};


