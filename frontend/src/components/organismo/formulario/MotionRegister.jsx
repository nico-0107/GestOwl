import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import dayjs from 'dayjs'
import Swal from 'sweetalert2'
import { Switch } from '@mui/material'
import { Input } from '../../molecula/Input'
import { InputError } from '../../molecula/InputError'
import { MotionCategoriaSelector } from '../MotionCategoriaSelector'
import { BotonPrimary } from '../../atomo/BotonPrimary'
import { generarEmbedding } from '../../../services/geminiService'

export const MotionRegister = ({
    onClose,
    tipo,
    accion,
    insertar,
    editar,
    dataSelect,
    cuenta,
    categorias,
    categoriaInicial,
    cargandoDatos
}) => {
    const categoriaPorDefecto = categoriaInicial ?? categorias?.[0];
    const [estado, setEstado] = useState(accion === 'Editar' ? dataSelect.estado === '1' : false);
    const [categoryMostrar, setCategoryMostrar] = useState(accion === 'Editar' ? categorias?.find(c => c.id === dataSelect.id_categoria) : categoriaPorDefecto);
    const [cargandoIA, setCargandoIA] = useState(false);
    const preparandoRegistro = Boolean(categoriaInicial && cargandoDatos);
    let errorRegistro;
    if (categoriaInicial && !preparandoRegistro) {
        if (!cuenta) errorRegistro = 'No se pudo cargar tu cuenta.';
        else if (!categorias?.some(c => c.id === categoryMostrar?.id)) {
            errorRegistro = 'La categoría no está disponible. Elige otra categoría.';
        }
    }
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset
    } = useForm({
        defaultValues: {
            monto: 0,
            tipo,
            estado: '0',
            fecha: dayjs().format('YYYY-MM-DD'),
            descrip: '',
            id_categoria: categoriaPorDefecto?.id,
            id_cuenta: cuenta?.id
        }
    })

    const controlEstado = (e) => {
        const isChecked = e.target.checked;
        setEstado(isChecked);
        setValue("estado", isChecked ? '1' : '0');
    };

    const obtenerEmbedding = async (tipoMovimiento, idCategoria, descripcion) => {
        try {
            const categoriaObj = categorias?.find(c => Number(c.id) === Number(idCategoria));
            const nombreCategoria = categoriaObj ? categoriaObj.descrip : 'General';
            const textoParaVector = `${tipoMovimiento === 'i' ? 'Ingreso' : 'Gasto'} - ${nombreCategoria} - ${descripcion || 'Sin descripción'}`;

            return await generarEmbedding(textoParaVector);

        } catch (error) {
            console.error('No se pudo indexar el movimiento:', error.message);
            return null;
        }
    };

    const onSubmit = handleSubmit(async (data) => {
        if (preparandoRegistro || errorRegistro) return;
        setCargandoIA(true);

        const vectorEmbedding = await obtenerEmbedding(data.tipo, data.id_categoria, data.descrip);
        const dataFinal = {
            tipo: data.tipo,
            estado: data.estado,
            fecha: data.fecha,
            descrip: data.descrip,
            valor: Number(data.monto),
            id_categoria: data.id_categoria,
            id_cuenta: data.id_cuenta ?? cuenta?.id,
            embedding: vectorEmbedding ? JSON.stringify(vectorEmbedding) : null,
        };

        const avisarGuardado = (titulo, mensaje) => {
            if (vectorEmbedding) {
                Swal.fire(titulo, mensaje, 'success');
            } else {
                Swal.fire(titulo, `${mensaje} El asistente podrá encontrarlo cuando se vuelva a guardar con Gemini disponible.`, 'warning');
            }
        };

        if (accion === 'Editar') {
            editar({ idMotion: dataSelect.id, newData: dataFinal }, {
                onSuccess: () => {
                    avisarGuardado('¡Editado!', 'El movimiento se actualizó.');
                    onClose();
                },
                onError: () => {
                    Swal.fire('Error', 'No se pudo actualizar datos', 'error')
                },
                onSettled: () => setCargandoIA(false)
            })

        } else {
            insertar(dataFinal, {
                onSuccess: () => {
                    avisarGuardado('¡Guardado!', 'El movimiento se registró.');
                    onClose();
                },
                onError: (error) => {
                    Swal.fire('Error', error?.message || 'No se pudo guardar', 'error');
                },
                onSettled: () => setCargandoIA(false)
            });
        }
    })

    useEffect(() => {
        if (accion === 'Editar' && dataSelect) {
            // 2. Sincronizamos todo el formulario de una vez
            reset({
                monto: dataSelect.valor,
                tipo: dataSelect.tipo, // o el tipo que venga
                estado: dataSelect.estado,
                fecha: dataSelect.fecha,
                descrip: dataSelect.descrip,
                id_categoria: dataSelect.id_categoria,
                id_cuenta: dataSelect.id_cuenta
            });
        }
    }, [accion, dataSelect, reset]);

    return (
        <div className='fixed inset-0 z-200 flex items-center justify-center text-foreground'>
            <div
                className='absolute inset-0 bg-black/50 backdrop-blur-xs'
                onClick={onClose}
            >
            </div>


            <div className='relative z-10 w-full max-w-md p-6 bg-bg-primary rounded-lg shadow-xl border border-borde-ui'>
                <p className='text-xl font-bold mb-4'>
                    {accion === 'Editar' ? 'Editar' : 'Nuevo'}
                    {tipo === "i" ? " ingreso" : " gasto"}
                </p>

                {/*formulario */}
                <form
                    className='flex flex-col gap-2'
                    action=""
                    onSubmit={onSubmit}
                >
                    <div className='flex flex-col gap-6'>

                        {/* MONTO */}
                        <div className='flex flex-col gap-2 '>
                            <label >Monto:</label>
                            <Input
                                type='number'
                                placeholder='Ingrese el monto'
                                isReadOnly={false}
                                register={register}
                                name='monto'
                                step='0.01'
                                rules={{
                                    required: "Monto obligatorio",
                                    Number: "El campo es de tipo númerico"
                                }}
                            />
                            <InputError errors={errors} name='monto' />
                        </div>

                        {/* ESTADO */}
                        <div className='flex flex-row gap-2 items-center '>
                            <label >{tipo === "i" ? "Fue recibido:" : " Fue Pagado:"}</label>
                            <Switch
                                onChange={controlEstado}
                                checked={estado}
                                color='secondary'
                            />
                        </div>

                        {/* FECHA*/}
                        <div className='flex flex-row gap-2 items-center relative '>
                            <label >Fecha: </label>
                            <Input
                                type='date'
                                placeholder='fecha'
                                isReadOnly={false}
                                register={register}
                                name='fecha'
                                rules={{
                                    required: "Fecha obligatorio"
                                }}
                            />
                            <InputError errors={errors} name='fecha' />
                        </div>

                        {/* DESCRIP */}
                        <div className='flex flex-col gap-2 relative'>
                            <label >Descripción:</label>
                            <Input
                                type='text'
                                placeholder='Escribe algo...'
                                isReadOnly={false}
                                register={register}
                                name='descrip'
                                rules={{
                                    required: "Categoria obligatoria",
                                    minLength: {
                                        value: 3,
                                        message: 'La descripcion debe tener mínimo 2 caracteres'
                                    }
                                }}
                            />
                            <InputError errors={errors} name='descrip' />
                        </div>

                        {/* CATEGORIA */}
                        <div className='flex flex-row gap-2 items-center '>
                            <label >Categoría: </label>
                            <MotionCategoriaSelector
                                value={categoryMostrar}
                                onChange={setCategoryMostrar}
                                categorias={categorias}
                                setValue={setValue}
                            />
                        </div>

                    </div>

                    {preparandoRegistro && <p role="status" className="text-sm">Cargando datos del movimiento…</p>}
                    {errorRegistro && <p role="alert" className="text-sm text-red-500">{errorRegistro}</p>}

                    <div className='flex justify-end gap-1'>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 transition-text duration-100 text-foreground hover:text-gray-700 cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <BotonPrimary
                            type="submit"
                            style="colorido"
                            disabled={Boolean(cargandoIA || preparandoRegistro || errorRegistro)}
                        >
                            {
                                cargandoIA ?
                                    'cargando...'
                                    :
                                    (accion === 'Editar' ?
                                        'Editar' :
                                        'Registrar')
                            }
                        </BotonPrimary>
                    </div>
                </form>
            </div >
        </div >
    )
}
