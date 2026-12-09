<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        try {
            if (!Schema::hasTable('categories')) {
                return response()->json([]);
            }

            $isAdmin = $request->has('all') && $request->all == 'true';

            if ($isAdmin) {
                return response()->json(Category::withCount(['products'])->orderBy('name')->get());
            } else {
                return response()->json(Category::whereHas('products', function ($query) {
                    $query->where('is_active', true)
                          ->where('stock_quantity', '>', 0);
                })->withCount(['products' => function ($query) {
                    $query->where('is_active', true)
                          ->where('stock_quantity', '>', 0);
                }])->orderBy('name')->get());
            }
        } catch (\Exception $e) {
            Log::error("Error in CategoryController@index: " . $e->getMessage());
            return response()->json([], 200);
        }
    }

    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255|unique:categories',
                'description' => 'nullable|string',
                'is_active' => 'sometimes|boolean',
            ], [
                'name.unique' => 'Esta categoría ya existe.'
            ]);

            $validated['slug'] = Str::slug($validated['name']);
            $category = Category::create($validated);

            return response()->json($category, 201);
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            Log::error("Error in CategoryController@store: " . $e->getMessage());
            return response()->json(['error' => 'Error al crear la categoría'], 500);
        }
    }

    public function update(Request $request, int|string $id)
    {
        $category = Category::findOrFail($id);

        try {
            $validated = $request->validate([
                'name' => 'sometimes|required|string|max:255|unique:categories,name,' . $category->id,
                'description' => 'sometimes|nullable|string',
                'is_active' => 'sometimes|boolean',
            ], [
                'name.unique' => 'Esta categoría ya existe.'
            ]);

            if (isset($validated['name'])) {
                $validated['slug'] = Str::slug($validated['name']);
            }

            $category->update($validated);

            return response()->json($category->fresh()->loadCount('products'));
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            Log::error("Error in CategoryController@update: " . $e->getMessage());
            return response()->json(['error' => 'Error al actualizar la categoría'], 500);
        }
    }

    public function show($id)
    {
        try {
            $category = Category::findOrFail($id);
            return response()->json($category);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Categoría no encontrada'], 404);
        }
    }

    public function destroy(Request $request, int|string $id)
    {
        try {
            $result = DB::transaction(function () use ($request, $id) {
                $category = Category::whereKey($id)->lockForUpdate()->firstOrFail();
                $productCount = $category->products()->count();

                if ($productCount > 0) {
                    $validated = $request->validate([
                        'replacement_category_id' => [
                            'required',
                            'integer',
                            'exists:categories,id',
                            Rule::notIn([$category->id]),
                        ],
                    ], [
                        'replacement_category_id.required' => 'Seleccione una categoría destino para transferir los productos.',
                        'replacement_category_id.exists' => 'La categoría destino seleccionada no existe.',
                        'replacement_category_id.not_in' => 'Seleccione una categoría distinta a la que desea eliminar.',
                    ]);

                    Category::whereKey($validated['replacement_category_id'])
                        ->lockForUpdate()
                        ->firstOrFail();

                    $category->products()->update([
                        'category_id' => $validated['replacement_category_id'],
                    ]);
                }

                $category->children()->update(['parent_id' => $category->parent_id]);
                $category->delete();

                return ['transferred_products' => $productCount];
            });

            return response()->json([
                'message' => 'Categoría eliminada correctamente.',
                'transferred_products' => $result['transferred_products'],
            ]);
        } catch (ValidationException | ModelNotFoundException $e) {
            throw $e;
        } catch (\Throwable $e) {
            Log::error("Error in CategoryController@destroy: " . $e->getMessage());
            return response()->json(['error' => 'Error al eliminar la categoría'], 500);
        }
    }
}
