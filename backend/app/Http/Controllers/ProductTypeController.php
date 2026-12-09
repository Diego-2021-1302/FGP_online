<?php

namespace App\Http\Controllers;

use App\Models\ProductType;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductTypeController extends Controller
{
    public function index()
    {
        return response()->json(
            ProductType::withCount('products')
                ->where('is_active', true)
                ->orderBy('name')
                ->get()
        );
    }

    public function adminIndex()
    {
        return response()->json(
            ProductType::withCount('products')
                ->orderBy('name')
                ->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:product_types,name',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);
        $validated['slug'] = $this->uniqueSlug($validated['name']);

        return response()->json(ProductType::create($validated), 201);
    }

    public function update(Request $request, int|string $id)
    {
        $productType = ProductType::findOrFail($id);
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255|unique:product_types,name,' . $productType->id,
            'description' => 'sometimes|nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        if (isset($validated['name'])) {
            $validated['slug'] = $this->uniqueSlug($validated['name'], $productType->id);
        }

        $productType->update($validated);

        return response()->json($productType);
    }

    public function destroy(int|string $id)
    {
        $productType = ProductType::findOrFail($id);
        $productCount = $productType->products()->count();

        if ($productCount > 0) {
            return response()->json([
                'message' => "No se puede eliminar: hay {$productCount} producto(s) asignado(s) a este tipo.",
            ], 409);
        }

        $productType->delete();

        return response()->json(['message' => 'Tipo de producto eliminado correctamente.']);
    }

    private function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $baseSlug = Str::slug($name) ?: 'tipo-producto';
        $slug = $baseSlug;
        $suffix = 2;

        while (true) {
            $query = ProductType::where('slug', $slug);
            if ($ignoreId !== null) {
                $query->where('id', '!=', $ignoreId);
            }

            if (!$query->exists()) {
                return $slug;
            }

            $slug = $baseSlug . '-' . $suffix++;
        }
    }
}
