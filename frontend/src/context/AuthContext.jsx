import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("luvia_user");
    if (!savedUser) return null;
    try {
      const parsed = JSON.parse(savedUser);
      if (parsed) {
        if (parsed._id && !parsed.id) parsed.id = parsed._id;
        if (parsed.id && !parsed._id) parsed._id = parsed.id;
      }
      return parsed;
    } catch {
      return null;
    }
  });


  const [token, setToken] = useState(() =>
    localStorage.getItem("luvia_token") || null
  );


  const [loading, setLoading] = useState(false);



  useEffect(() => {

    if (token) {

      localStorage.setItem(
        "luvia_token",
        token
      );

    } else {

      localStorage.removeItem(
        "luvia_token"
      );

    }

  }, [token]);




  useEffect(() => {

    if (user) {

      localStorage.setItem(
        "luvia_user",
        JSON.stringify(user)
      );

    } else {

      localStorage.removeItem(
        "luvia_user"
      );

    }

  }, [user]);






  const login = async (email, password) => {

    setLoading(true);

    try {

      const res = await api.post(
        "/auth/login",
        {
          email,
          password
        }
      );


      const {
        token: authToken,
        user: userData
      } = res.data;



      // Normalize MongoDB _id and id
      if (userData._id && !userData.id) {
        userData.id = userData._id;
      }
      if (userData.id && !userData._id) {
        userData._id = userData.id;
      }



      setToken(authToken);

      setUser(userData);


      setLoading(false);


      return {
        success:true,
        user:userData
      };


    } catch(err) {


      setLoading(false);


      return {
        success:false,
        error:
        err.response?.data?.message ||
        "Login failed"
      };

    }

  };







  const register = async(formData)=>{

    setLoading(true);


    try{


      const res = await api.post(
        "/auth/register",
        formData
      );



      const {
        token:authToken,
        user:userData
      } = res.data;



      if (userData._id && !userData.id) {
        userData.id = userData._id;
      }
      if (userData.id && !userData._id) {
        userData._id = userData.id;
      }



      setToken(authToken);

      setUser(userData);


      setLoading(false);



      return {
        success:true,
        user:userData
      };



    }catch(err){


      setLoading(false);


      return {

        success:false,

        error:
        err.response?.data?.message ||
        "Registration failed"

      };


    }


  };







  const logout = ()=>{


    setToken(null);

    setUser(null);


    localStorage.removeItem(
      "luvia_token"
    );


    localStorage.removeItem(
      "luvia_user"
    );


  };







  const updateCycleData = async (updatedFields) => {
    setUser((prev) => {
      const updated = {
        ...prev,
        ...updatedFields,
      };
      if (updated._id && !updated.id) updated.id = updated._id;
      if (updated.id && !updated._id) updated._id = updated.id;

      localStorage.setItem("luvia_user", JSON.stringify(updated));
      return updated;
    });

    try {
      const userId = user?._id || user?.id;
      if (userId) {
        await api.put(`/user/cycle/${userId}`, updatedFields);
      }
    } catch (err) {
      console.warn("Failed to sync cycle data to backend:", err.message);
    }
  };








  return (

    <AuthContext.Provider

      value={{

        user,

        token,

        isAuthenticated:!!token,

        loading,

        login,

        register,

        logout,

        updateCycleData

      }}

    >

      {children}

    </AuthContext.Provider>

  );


};






export const useAuth = ()=>{


  const context = useContext(AuthContext);



  if(!context){

    throw new Error(
      "useAuth must be used within AuthProvider"
    );

  }



  return context;


};