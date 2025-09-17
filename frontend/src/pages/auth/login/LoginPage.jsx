import { useState } from "react";
import { Link } from "react-router-dom";

import logo from "../../../../public/logo.png"

import { FaUser } from "react-icons/fa";
import { MdPassword } from "react-icons/md";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import LoadingSpinner from "../../../components/common/LoadingSpinner";
import { baseurl } from "../../../constant/url";
import toast from "react-hot-toast";

const LoginPage = () => {
	const [formData, setFormData] = useState({
		username: "",
		password: "",
	});
	const queryClient = useQueryClient();

	const {
		mutate: loginMutation,
		isPending,
		isError,
		error,
	} = useMutation({
		mutationFn: async ({ username, password }) => {
			try {
				const res = await fetch(`${baseurl}/api/auth/login`, {
					method: "POST",
					credentials : "include",
					headers: {
						"Content-Type": "application/json", 
						"Accept": "application/json",	
					},
					body: JSON.stringify({ username, password }),
				});

				const data = await res.json();

				if (!res.ok) {
					throw new Error(data.error || "Something went wrong");
				}
				
				
				return data;
			} catch (error) {
				throw Error(error);
			}
		},
		onSuccess: () => {
			toast.success("Login success")
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		loginMutation(formData);
	};

	const handleInputChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value });
	};

	return (
		<div className='max-w-screen-xl mx-auto flex h-screen'>
			<div className='flex-1 flex flex-col justify-center items-center'>
				<form className='flex gap-4 flex-col' onSubmit={handleSubmit}>
					 <img src={logo} alt="" className='w-24 lg:hidden fill-white'/>
					<h1 className='text-4xl font-extrabold text-[rgb(220,165,77)]'>Login to Echo.social</h1>
					<label className='input input-bordered rounded flex items-center gap-2'>
						<FaUser />
						<input
							type='text'
							className='grow'
							placeholder='username'
							name='username'
							onChange={handleInputChange}
							value={formData.username}
						/>
					</label>

					<label className='input input-bordered rounded flex items-center gap-2'>
						<MdPassword />
						<input
							type='password'
							className='grow'
							placeholder='Password'
							name='password'
							onChange={handleInputChange}
							value={formData.password}
						/>
					</label>
					<button className='btn rounded-full btn-primary text-black'>
						{isPending ? <LoadingSpinner/> : "Login"}
					</button>
					{isError && <p className='text-red-500'>{error.message}</p>}
				</form>
				<div className='flex flex-col gap-2 mt-4'>
					<p className='text-[rgb(220,165,77)] text-lg'>{"Don't"} have an account?</p>
					<Link to='/signup'>
						<button className='btn rounded-full btn-primary text-[rgb(220,165,77)] btn-outline w-full'>Sign up</button>
					</Link>
				</div>
			</div>
			<div className='flex-1 hidden lg:flex items-center  justify-center'>
				<img src={logo} alt="" className='lg:w-1/1.2 fill-white' />
			</div>
		</div>
	);
};
export default LoginPage;